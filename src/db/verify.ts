import { db } from "./index";
import { verifyDatabase } from "./verify-core";

verifyDatabase(db)
  .then(({ checks, failures }) => {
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