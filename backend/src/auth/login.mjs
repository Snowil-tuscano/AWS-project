import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import { success, error } from "../shared/response.mjs";

const cognitoClient = new CognitoIdentityProviderClient({});

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return error("Missing required fields: email, password", 400);
    }

    // Authenticate with Cognito
    const authCommand = new InitiateAuthCommand({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: process.env.COGNITO_CLIENT_ID,
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password,
      },
    });

    const authResult = await cognitoClient.send(authCommand);
    const { IdToken, AccessToken, RefreshToken, ExpiresIn } =
      authResult.AuthenticationResult;

    return success({
      message: "Login successful",
      idToken: IdToken,
      accessToken: AccessToken,
      refreshToken: RefreshToken,
      expiresIn: ExpiresIn,
    });
  } catch (err) {
    console.error("Login error:", err);

    if (
      err.name === "NotAuthorizedException" ||
      err.name === "UserNotFoundException"
    ) {
      return error("Invalid email or password", 401);
    }

    if (err.name === "UserNotConfirmedException") {
      return error("Please verify your email before logging in", 403);
    }

    return error(err.message || "Internal server error", 500);
  }
};
