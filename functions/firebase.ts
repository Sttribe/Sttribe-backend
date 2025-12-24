import admin from "firebase-admin";

// Initialize Firebase Admin SDK
if (admin.apps.length === 0) {
  try {
    // Hardcoded service account configuration
    const serviceAccount: admin.ServiceAccount = {
      "projectId": "sttribe-85b3b",
      "privateKey": "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCyzVXD/SWz4hGb\nQ3b5RVbUcTpLhi9y8gjpsAcxdNA8ektP+qdsIHeURQHPC2p+GgaY5PaAZZe3yHnS\nMQpe8BAaC5IGi4S5mQWTQKfzNTlTfcbrOylNrsU3wD3K5HUz1x5eybwM9JRDiIBR\nOuEy29TWMMMrQIt8KAdlGCaIkGIW/+UEothuIuEZ662B3QdCX5LI2Zj4PCYUER/M\neg28tRjRshJ3bghwslw5oenDS1o1IDuDNUvwZi0lVJWVcTx7rh0C90u74KOMeHyC\nqYzyuM752Esx1XhYsbCXeRCG1wnRf2EG6Ew/ZD4yUhP7Yvw4MhS6O8eJq4mQTwvY\nkiZ+Af7JAgMBAAECggEAP3rWJciE77nl3VVU8ofzHWZ7t1+TDgCvOGRWEXFzEt2q\nSmFnumRGgB4F19+qNc4ApJy5hXlMJaQn1/+wOmeJl+2esPMssoYI7DAq0JaHXUSM\n8GvnLJzNiQ8YASYeFEMeFbISsRjOYLGgOPaqCFfy1v6l8/+s5e4CPhqWZ6q3IImu\nPICYMvUlzGc3PW1PDufwMY5zIvgrvGw6HNxMp4fEITBg2ERG07CH+uz9kMy/8aS8\nVPSIlzGkRGgfH2hE/hd9SnWaPvFIX+UDmIY/yQ8bHTrMVOJtwtML+XXxcUyDcFWS\noWvKecJ9dP4quEFq0JgoiOqL8NBCQzne43y/cztXRwKBgQDiCLJimGy5poWXAzqQ\nt1iw3csKCGI1a0QpLfM1Cje4+04TrKyYu/uH7yZltz4sLjgV5bnLtd62q7AECmHO\nNKE592cX7upGwzJDhbapuGlfG4HQz6LF4a5NZwk+iQjfEVFvh8D5PaLQn6otTtTH\ndSi8TJLbbiMcbjR9uVHe0zE0TwKBgQDKgaYQmyLVbUJd5MUgYsemcywgF+nXhfCR\nJHowHoYdM5TZ9ELXRF0vTGF3sZBN9+RYibqdtnbEWDlcMSCUSBccBwxGY4lO1rFr\nd40P1BIvL9FMR/4nOdBo425wxsQWC7SvfMiPpBNOV7E3w1tKmJx8TRSkwKfjFHK9\nHBS0kecdZwKBgQCPRr/8a24PyBRKAwvui6m2gwCe3W2TOuk7yRqu9kkYAoQdSIkn\nT5FDOz51n0/TpYB7sOCy1hfUZsPt677PfODt43r/2ru6GyUTVADTWEfCt6bz+4nM\nMR/RhIyBjU+IRmv+bGjQFFfOMkcm7R9HR2aI5Wj5mri63sh7IStaOTipVQKBgBfS\n1NSTS6/MIMinB0HeHRrJ5eEIryv5x+lrXyyWCrUYwmQ5xjtJAaV02OqZ6x4hEa4Q\n1fGD68kBkA32gZywNnfHpHwLbbXmsAyyjdfU3SbL+1V8CrxWotwUFYQS/jKRwfn7\nNiUf6l2HF4Q16WGHPrGo58rSF24xk6YHza/IkmX1AoGBAIBdzkvHpv6Rq3MPZsPX\ndyh7DO8+4xPty7hL12zvopSaqwRW2R7Vhlq4j5mqpNA3/VQwodZZW6DTDv0j2yDP\nCmfd3STtz6rxYdFfyEB3BbUVoLOE/rFWHGKzjOLY1V+iIrSGe/YuRkGqB+iz2F8f\nUZhAHAEWY7W0EGFH69ophIRb\n-----END PRIVATE KEY-----\n",
      "clientEmail": "firebase-adminsdk-cferu@sttribe-85b3b.iam.gserviceaccount.com"
    };
    
    console.log("Initializing Firebase with service account for project:", serviceAccount.projectId);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.projectId
    });
    console.log("Firebase service account initialized successfully");
    console.log("Firebase Admin SDK initialized successfully");
  } catch (error) {
    console.error("Failed to initialize Firebase Admin SDK:", error);
    throw error;
  }
}

// Export the default app
export default admin.app();