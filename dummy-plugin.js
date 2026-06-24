export default function dummyPlugin(arg1, arg2) {
  console.log("PLUGIN ARG1:", JSON.stringify(arg1, null, 2));
  console.log("PLUGIN ARG2:", JSON.stringify(arg2, null, 2));
  return {};
}
