import { db } from "./index";
import { seedItems } from "./seed-items-core";

seedItems(db)
  .then((result) => {
    console.log("Item seed completed", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during item seed: ", error);
    process.exit(1);
  });