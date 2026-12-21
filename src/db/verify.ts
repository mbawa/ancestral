import { db } from "./index";
import { verifyActivities } from "./verify-activities";
import { verifyDatabase } from "./verify-core";
import { verifyDiets } from "./verify-diets";
import { verifyGoals } from "./verify-goals";
import { verifyItems } from "./verify-items";

Promise.all([verifyDatabase(db), verifyItems(db), verifyActivities(db), verifyGoals(db), verifyDiets(db)])
  .then((results) => {
    const checks = results.reduce((sum, r) => sum + r.checks, 0);
    const failures = results.flatMap((r) => r.failures);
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