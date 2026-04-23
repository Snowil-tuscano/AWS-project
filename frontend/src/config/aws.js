const awsConfig = {
  region: import.meta.env.VITE_AWS_REGION || "us-east-1",
  cognitoUserPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || "",
  cognitoClientId: import.meta.env.VITE_COGNITO_CLIENT_ID || "",
  apiEndpoint: import.meta.env.VITE_API_ENDPOINT || "http://localhost:3000",
  s3Bucket: import.meta.env.VITE_S3_BUCKET || "",
};

export default awsConfig;
