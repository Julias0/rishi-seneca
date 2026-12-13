// Mock both SDK views of a tool request, including the original model turn.
export function toolReply(...functionCalls) {
    const parts = functionCalls.map(functionCall => ({ functionCall }));
    return { functionCalls, candidates: [{ content: { role: "model", parts } }] };
}
