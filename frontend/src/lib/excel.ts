/** xlsx 는 크기가 커서 쓸 때만 불러온다 */
export async function writeExcelFile(fileName: string, rows: Record<string, unknown>[]) {
  const XLSX = await import('xlsx');
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Dates');
  XLSX.writeFile(workbook, fileName);
}

/** 첫 번째 시트를 행 목록으로 읽는다 */
export async function readExcelFile<T = Record<string, unknown>>(file: File): Promise<T[]> {
  const XLSX = await import('xlsx');
  const workbook = XLSX.read(await file.arrayBuffer());
  return XLSX.utils.sheet_to_json<T>(workbook.Sheets[workbook.SheetNames[0]]);
}
