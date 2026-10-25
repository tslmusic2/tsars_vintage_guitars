
export function validateReqBody(req:unknown):req is Record<string, unknown> {
    return (
        req !== null &&
        typeof req === 'object' &&
        !Array.isArray(req)
    )
    
}