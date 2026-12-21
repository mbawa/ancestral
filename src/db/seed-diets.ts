import { db } from "./index";
import { seedDiets } from "./seed-diets-core";

seedDiets(db)
  .then((result) => {
    console.log("Diet seed completed", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during diet seed: ", error);
    process.exit(1);
  });