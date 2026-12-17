import { db } from "./index";
import { seedGoals } from "./seed-goals-core";

seedGoals(db)
  .then((result) => {
    console.log("Goal seed completed", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during goal seed: ", error);
    process.exit(1);
  });