import puppeteer, { type Browser } from "puppeteer";

let cachedBrowser: Browser | null = null;

async function getBrowser(): Promise<Browser> {
  if (cachedBrowser?.connected) return cachedBrowser;
  cachedBrowser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  return cachedBrowser;
}

export async function generateReportPDF(reportId: string, baseUrl: string): Promise<Buffer> {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    const url = `${baseUrl}/rapor-onizleme/${reportId}`;
    await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });

    const pdfData = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "18mm", right: "12mm", bottom: "20mm", left: "12mm" },
      displayHeaderFooter: true,
      headerTemplate: `
        <div style="font-family:'Inter',sans-serif; font-size:9px; color:#475569; width:100%; padding:0 12mm; display:flex; justify-content:space-between; align-items:center;">
          <span><strong style="color:#047857;">YeşilKöprü</strong> · Karbon Ayak İzi Raporu</span>
          <span>${reportId}</span>
        </div>`,
      footerTemplate: `
        <div style="font-family:'Inter',sans-serif; font-size:8px; color:#94A3B8; width:100%; padding:0 12mm; display:flex; justify-content:space-between;">
          <span>Erasmus+ EmpowerED · Manisa OSB</span>
          <span>Sayfa <span class="pageNumber"></span> / <span class="totalPages"></span></span>
        </div>`,
    });

    return Buffer.from(pdfData);
  } finally {
    await page.close();
  }
}
