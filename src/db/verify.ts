import { db } from "./index";
import { verifyDatabase } from "./verify-core";
import { verifyItems } from "./verify-items";

Promise.all([verifyDatabase(db), verifyItems(db)])
  .then(([foods, items]) => {
    const checks = foods.checks + items.checks;
    const failures = [...foods.failures, ...items.failures];
    if (failures.length) {
      console.error(`FAILED: ${failures.length} of ${checks} checks`);
      for (const f of failures) console.error(" - " + f);
      process.exit(1);
    }
    console.log(`OK: all ${checks} checks passed`);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during verify: ", error);
    process.exit(1);
  });