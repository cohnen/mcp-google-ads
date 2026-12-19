"""Offline checks for the fork, with no account, network or Keychain access."""
import json
import unittest
from unittest.mock import Mock, patch

import google_ads_server as ads


def response(body, status=200):
    result = Mock(status_code=status)
    result.json.return_value = body
    return result


class SearchTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.headers = {"Authorization": "synthetic"}
        for name, value in [("get_credentials", object()), ("get_headers", self.headers)]:
            handler = patch.object(ads, name, return_value=value)
            handler.start()
            self.addCleanup(handler.stop)
        transport = patch.object(ads.requests, "post")
        self.post = transport.start()
        self.addCleanup(transport.stop)
        self.customer = "1234567890"
        self.query = "SELECT campaign.id FROM campaign"

    async def query_json(self):
        return await ads.run_gaql(self.customer, self.query, "json", None)

    async def test_complete_result_preserves_order_headers_query_and_metadata(self):
        rows = [{"campaign": {"id": str(i)}} for i in range(10001)]
        self.post.side_effect = [
            response({"results": rows[:10000], "nextPageToken": "one", "fieldMask": "campaign.id"}),
            response({"nextPageToken": "two"}),
            response({"results": rows[10000:], "summaryRow": {"campaign": {}}}),
        ]
        body = json.loads(await self.query_json())
        self.assertEqual(body, {"results": rows, "fieldMask": "campaign.id",
                                "summaryRow": {"campaign": {}}})
        self.assertEqual(self.post.call_count, 3)
        for call, token in zip(self.post.call_args_list, (None, "one", "two")):
            payload = {"query": self.query}
            if token:
                payload["pageToken"] = token
            self.assertEqual(call.kwargs["json"], payload)
            self.assertEqual(call.kwargs["headers"], self.headers)
            self.assertEqual(call.args[0], "https://googleads.googleapis.com/"
                             f"{ads.API_VERSION}/customers/{self.customer}/googleAds:search")

    async def test_empty_search(self):
        self.post.return_value = response({})
        self.assertIn("No results", await self.query_json())
        self.post.assert_called_once()

    async def test_later_failure_does_not_return_incomplete_data(self):
        self.post.side_effect = [
            response({"results": [{"campaign": {"id": "partial"}}], "nextPageToken": "next"}),
            response({}, 503),
        ]
        result = await self.query_json()
        self.assertIn("503", result)
        self.assertNotIn("partial", result)

    async def test_malformed_or_cyclic_page(self):
        for final in ({"nextPageToken": "one"}, {"results": "bad"}, {"nextPageToken": 2}):
            with self.subTest(final=final):
                self.post.reset_mock()
                self.post.side_effect = [
                    response({"nextPageToken": "one"}),
                    response({"nextPageToken": "two"}),
                    response(final),
                ]
                self.assertIn("Invalid", await self.query_json())
                self.assertEqual(self.post.call_count, 3)

    async def test_formatted_output_includes_both_pages(self):
        for mode in ("csv", "table", "query"):
            with self.subTest(mode=mode):
                self.post.side_effect = [
                    response({"results": [{"campaign": {"id": "first"}}], "nextPageToken": "again"}),
                    response({"results": [{"campaign": {"id": "second"}}]}),
                ]
                if mode == "query":
                    result = await ads.execute_gaql_query(self.customer, self.query)
                else:
                    result = await ads.run_gaql(self.customer, self.query, mode, None)
                self.assertIn("first", result)
                self.assertIn("second", result)

    async def test_two_asset_searches_have_independent_tokens(self):
        self.post.side_effect = [
            response({"nextPageToken": "assets"}),
            response({"results": [{"asset": {"id": "1", "name": "sample", "type": "IMAGE"}}]}),
            response({"nextPageToken": "links"}),
            response({"results": [{"asset": {"id": "1"}, "campaign": {"name": "linked"}}]}),
        ]
        result = await ads.get_asset_usage(self.customer, None, "IMAGE")
        self.assertIn("linked", result)
        self.assertEqual([call.kwargs["json"].get("pageToken") for call in self.post.call_args_list],
                         [None, "assets", None, "links"])

    def test_mutation_is_sent_once_even_if_response_has_a_token(self):
        self.post.return_value = response({"nextPageToken": "unused"})
        ads.post_mutate_request(self.customer, [{"synthetic": {}}], validate_only=True)
        self.post.assert_called_once()
        self.assertTrue(self.post.call_args.args[0].endswith("googleAds:mutate"))
        self.assertTrue(self.post.call_args.kwargs["json"]["validateOnly"])
