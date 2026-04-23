import { QueryCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import docClient from "../shared/dynamo.mjs";
import { extractUser } from "../shared/auth-middleware.mjs";
import { success, error } from "../shared/response.mjs";

export const handler = async (event) => {
  try {
    // Extract authenticated user
    const user = extractUser(event);

    // Parse query parameters
    const params = event.queryStringParameters || {};
    const { budget, category, location } = params;

    if (!category) {
      return error("Missing required parameter: category", 400);
    }

    const maxBudget = budget ? parseFloat(budget) : Infinity;

    // Query destinations by category using GSI
    const queryParams = {
      TableName: process.env.DESTINATIONS_TABLE,
      IndexName: "category-index",
      KeyConditionExpression: "category = :cat",
      ExpressionAttributeValues: {
        ":cat": category.toLowerCase(),
      },
    };

    // Add budget filter if provided
    if (budget) {
      queryParams.FilterExpression = "estimatedCost <= :budget";
      queryParams.ExpressionAttributeValues[":budget"] = maxBudget;
    }

    const queryResult = await docClient.send(new QueryCommand(queryParams));
    let destinations = queryResult.Items || [];

    // Filter by location if provided (case-insensitive partial match)
    if (location) {
      const locationLower = location.toLowerCase();
      destinations = destinations.filter(
        (d) =>
          d.location &&
          d.location.toLowerCase().includes(locationLower)
      );
    }

    // Sort by rating descending
    destinations.sort((a, b) => (b.rating || 0) - (a.rating || 0));

    // Take top 10
    const topResults = destinations.slice(0, 10);

    // Build image URLs from S3
    const s3Bucket = process.env.S3_BUCKET;
    const region = process.env.AWS_REGION || "us-east-1";
    const resultsWithImages = topResults.map((dest) => ({
      ...dest,
      imageUrl: dest.imageKey
        ? `https://${s3Bucket}.s3.${region}.amazonaws.com/destinations/${dest.imageKey}`
        : dest.imageUrl || null,
    }));

    // Store recommendation in history
    const timestamp = new Date().toISOString();
    await docClient.send(
      new PutCommand({
        TableName: process.env.RECOMMENDATIONS_TABLE,
        Item: {
          userId: user.userId,
          timestamp,
          query: { budget: maxBudget, category, location: location || "any" },
          resultCount: resultsWithImages.length,
          destinationIds: resultsWithImages.map((d) => d.destinationId),
          ttl: Math.floor(Date.now() / 1000) + 90 * 24 * 60 * 60, // 90 days TTL
        },
      })
    );

    return success({
      query: { budget: maxBudget, category, location: location || "any" },
      count: resultsWithImages.length,
      recommendations: resultsWithImages,
    });
  } catch (err) {
    console.error("Recommendations error:", err);
    return error(err.message || "Failed to fetch recommendations", 500);
  }
};
