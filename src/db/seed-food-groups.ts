import { db } from "./index";
import { seedFoodGroups } from "./seed-food-groups-core";

seedFoodGroups(db)
  .then((result) => {
    console.log("Food group seed completed", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during food group seed: ", error);
    process.exit(1);
  });