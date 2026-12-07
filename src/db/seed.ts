import { db } from "./index";
import { seedDatabase } from "./seed-core";

seedDatabase(db)
  .then((result) => {
    console.log("Seed completed", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during seed: ", error);
    process.exit(1);
  });