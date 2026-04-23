import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import docClient from "../shared/dynamo.mjs";
import { extractUser } from "../shared/auth-middleware.mjs";
import { success, error } from "../shared/response.mjs";

const VALID_CATEGORIES = ["beach", "adventure", "cultural", "nature", "urban"];

export const handler = async (event) => {
  try {
    // Extract authenticated user
    const user = extractUser(event);

    const body = JSON.parse(event.body || "{}");
    const { budget, interests, preferredDestinationType, location } = body;

    // Validate
    if (!budget && !interests && !preferredDestinationType) {
      return error(
        "At least one preference field is required: budget, interests, preferredDestinationType",
        400
      );
    }

    if (
      preferredDestinationType &&
      !VALID_CATEGORIES.includes(preferredDestinationType.toLowerCase())
    ) {
      return error(
        `Invalid destination type. Valid options: ${VALID_CATEGORIES.join(", ")}`,
        400
      );
    }

    // Build update expression dynamically
    const expressionParts = [];
    const expressionNames = {};
    const expressionValues = {};

    if (budget !== undefined) {
      expressionParts.push("#pref.#budget = :budget");
      expressionNames["#pref"] = "preferences";
      expressionNames["#budget"] = "budget";
      expressionValues[":budget"] = parseFloat(budget);
    }

    if (interests) {
      expressionParts.push("#pref.#interests = :interests");
      expressionNames["#pref"] = "preferences";
      expressionNames["#interests"] = "interests";
      expressionValues[":interests"] = Array.isArray(interests)
        ? interests
        : [interests];
    }

    if (preferredDestinationType) {
      expressionParts.push("#pref.#destType = :destType");
      expressionNames["#pref"] = "preferences";
      expressionNames["#destType"] = "preferredDestinationType";
      expressionValues[":destType"] = preferredDestinationType.toLowerCase();
    }

    if (location) {
      expressionParts.push("#pref.#location = :location");
      expressionNames["#pref"] = "preferences";
      expressionNames["#location"] = "location";
      expressionValues[":location"] = location;
    }

    // Always update the timestamp
    expressionParts.push("#updatedAt = :updatedAt");
    expressionNames["#updatedAt"] = "updatedAt";
    expressionValues[":updatedAt"] = new Date().toISOString();

    const updateCommand = new UpdateCommand({
      TableName: process.env.USERS_TABLE,
      Key: { userId: user.userId },
      UpdateExpression: `SET ${expressionParts.join(", ")}`,
      ExpressionAttributeNames: expressionNames,
      ExpressionAttributeValues: expressionValues,
      ReturnValues: "ALL_NEW",
    });

    const result = await docClient.send(updateCommand);

    return success({
      message: "Preferences updated successfully",
      preferences: result.Attributes.preferences,
    });
  } catch (err) {
    console.error("Save preferences error:", err);
    return error(err.message || "Failed to save preferences", 500);
  }
};
