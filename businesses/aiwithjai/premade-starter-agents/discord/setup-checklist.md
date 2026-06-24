# Discord Setup Checklist

1. Install or open Kimaki.
2. Start gateway onboarding:
   ```bash
   kimaki --gateway
   ```
3. Authorize the shared Kimaki bot in the customer's Discord server.
4. Create category: `AI Employees`.
5. Create channels from `channel-map.json`.
6. Map the project directory to the installed starter-agent workspace.
7. In each channel, run `/agent` and select the matching employee.
8. Send the employee one real task and verify it responds with a useful next action.
