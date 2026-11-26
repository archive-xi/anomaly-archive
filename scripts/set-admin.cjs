
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require("../serviceAccountKey.json");

const uid = process.argv[2];

if (!uid) {
  console.error("Please provide your Firebase User UID.");
  process.exit(1);
}

const app = initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth(app);

async function assignDirector() {
  try {
    const user = await auth.getUser(uid);

    const existingClaims = user.customClaims || {};

    await auth.setCustomUserClaims(uid, {
      ...existingClaims,
      admin: true,
    });

    console.log("Director privileges successfully assigned.");
    console.log("Account:", user.email);
    console.log("UID:", uid);
  } catch (error) {
    console.error("Unable to assign Director privileges:", error);
    process.exitCode = 1;
  } finally {
    await app.delete();
  }
}

assignDirector();
