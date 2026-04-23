/**
 * Extracts user identity from the API Gateway Cognito authorizer claims.
 * When using a Cognito User Pool authorizer, the JWT claims are automatically
 * attached to event.requestContext.authorizer.claims.
 */
export function extractUser(event) {
  const claims = event.requestContext?.authorizer?.claims;

  if (!claims) {
    throw new Error("No authorization claims found in request context");
  }

  return {
    userId: claims.sub,
    email: claims.email || claims["cognito:username"],
    name: claims.name || "",
  };
}
