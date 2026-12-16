import { db } from "./index";
import { seedActivities } from "./seed-activities-core";

seedActivities(db)
  .then((result) => {
    console.log("Activity seed completed", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during activity seed: ", error);
    process.exit(1);
  });