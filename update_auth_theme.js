const fs = require("fs");

function addDarkModeClasses(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");

  // Main backgrounds
  content = content.replace("bg-[#f8fafc]", "bg-[#f8fafc] dark:bg-slate-950");
  content = content.replace(/bg-white/g, "bg-white dark:bg-[#0a0a0a]");

  // Fix the decorative boxes that shouldn't be dark bg
  content = content.replace("bg-white dark:bg-[#0a0a0a]/10", "bg-white/10");
  content = content.replace("bg-white dark:bg-[#0a0a0a]/5", "bg-white/5");

  // Text colors
  content = content.replace(/text-gray-900/g, "text-gray-900 dark:text-white");
  content = content.replace(
    /text-gray-700/g,
    "text-gray-700 dark:text-slate-300",
  );
  content = content.replace(
    /text-gray-500/g,
    "text-gray-500 dark:text-slate-400",
  );
  content = content.replace(
    /text-gray-600/g,
    "text-gray-600 dark:text-slate-400",
  );

  // Inputs
  content = content.replace(
    /!bg-gray-50\/50 hover:!bg-white focus:!bg-white/g,
    "!bg-gray-50/50 hover:!bg-white focus:!bg-white dark:!bg-slate-900 dark:hover:!bg-slate-800 dark:focus:!bg-slate-800 dark:text-white dark:border-slate-700",
  );
  content = content.replace(
    /className="!h-11 !rounded-xl"/g,
    'className="!h-11 !rounded-xl dark:!bg-slate-900 dark:!border-slate-700 dark:text-white"',
  );

  // Dividers
  content = content.replace(
    /text-gray-400/g,
    "text-gray-400 dark:text-slate-500",
  );

  fs.writeFileSync(filePath, content, "utf-8");
  console.log(`Updated ${filePath}`);
}

addDarkModeClasses(
  "d:\\Project\\zelvira-wa-service\\zelvira-wa\\app\\(auth)\\login\\page.tsx",
);
addDarkModeClasses(
  "d:\\Project\\zelvira-wa-service\\zelvira-wa\\app\\register\\page.tsx",
);
