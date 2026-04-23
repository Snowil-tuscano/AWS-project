import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  AdminConfirmSignUpCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import docClient from "../shared/dynamo.mjs";
import { success, error } from "../shared/response.mjs";

const cognitoClient = new CognitoIdentityProviderClient({});

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { email, password, name } = body;

    // Validate input
    if (!email || !password || !name) {
      return error("Missing required fields: email, password, name", 400);
    }

    if (password.length < 8) {
      return error("Password must be at least 8 characters long", 400);
    }

    // Sign up user with Cognito
    const signUpCommand = new SignUpCommand({
      ClientId: process.env.COGNITO_CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [
        { Name: "email", Value: email },
        { Name: "name", Value: name },
      ],
    });

    const signUpResult = await cognitoClient.send(signUpCommand);
    const userId = signUpResult.UserSub;

    // Auto-confirm user for demo purposes
    // In production, you'd use email verification
    const confirmCommand = new AdminConfirmSignUpCommand({
      UserPoolId: process.env.COGNITO_USER_POOL_ID,
      Username: email,
    });
    await cognitoClient.send(confirmCommand);

    // Create user profile in DynamoDB
    await docClient.send(
      new PutCommand({
        TableName: process.env.USERS_TABLE,
        Item: {
          userId,
          email,
          name,
          preferences: {},
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      })
    );

    return success(
      {
        message: "Account created successfully",
        userId,
      },
      201
    );
  } catch (err) {
    console.error("Signup error:", err);

    if (err.name === "UsernameExistsException") {
      return error("An account with this email already exists", 409);
    }
    if (err.name === "InvalidPasswordException") {
      return error(
        "Password does not meet requirements: minimum 8 characters, uppercase, lowercase, and numbers",
        400
      );
    }

    return error(err.message || "Internal server error", 500);
  }
};
