-- CreateTable
CREATE TABLE "AccountingReport" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reportDate" TEXT NOT NULL,
    "invoiceCount" INTEGER NOT NULL DEFAULT 0,
    "sales" REAL NOT NULL DEFAULT 0,
    "cashSales" REAL NOT NULL DEFAULT 0,
    "creditSales" REAL NOT NULL DEFAULT 0,
    "oldCollections" REAL NOT NULL DEFAULT 0,
    "inputs" REAL NOT NULL DEFAULT 0,
    "purchases" REAL NOT NULL DEFAULT 0,
    "fuel" REAL NOT NULL DEFAULT 0,
    "otherExpenses" REAL NOT NULL DEFAULT 0,
    "outstanding" REAL NOT NULL DEFAULT 0,
    "note" TEXT,
    "userId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AccountingReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "AccountingReport_reportDate_key" ON "AccountingReport"("reportDate");

-- CreateIndex
CREATE INDEX "AccountingReport_userId_idx" ON "AccountingReport"("userId");
