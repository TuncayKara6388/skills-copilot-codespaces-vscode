import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import ExcelJS from 'exceljs'
import type { ProductionCalculation } from '../types'

export class ExportService {
  async exportToPDF(
    calculations: ProductionCalculation[],
    productionDate: string,
    summaryNumber: string
  ): Promise<void> {
    const doc = new jsPDF()

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text('ÜRETİM İCMALİ', 105, 15, { align: 'center' })

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`İcmal No: ${summaryNumber}`, 15, 25)
    doc.text(`Üretim Tarihi: ${productionDate}`, 15, 30)

    const productionLines = [...new Set(calculations.map((c) => c.production_line))]

    let yPos = 40

    for (const line of productionLines) {
      const lineCalculations = calculations.filter((c) => c.production_line === line)

      if (yPos > 250) {
        doc.addPage()
        yPos = 20
      }

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.text(`${line}`, 15, yPos)
      yPos += 5

      const tableData = lineCalculations.map((calc) => [
        calc.raw_material_name,
        calc.total_kg.toFixed(2) + ' KG',
      ])

      autoTable(doc, {
        startY: yPos,
        head: [['Hammadde', 'Toplam KG']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 9, font: 'helvetica' },
        headStyles: { fillColor: [66, 139, 202], fontStyle: 'bold' },
      })

      yPos = (doc as any).lastAutoTable.finalY + 10
    }

    const totalKg = calculations.reduce((sum, calc) => sum + calc.total_kg, 0)
    doc.setFont('helvetica', 'bold')
    doc.text(`TOPLAM: ${totalKg.toFixed(2)} KG`, 15, yPos)

    doc.save(`uretim-icmali-${summaryNumber}.pdf`)
  }

  async exportToExcel(
    calculations: ProductionCalculation[],
    productionDate: string,
    summaryNumber: string
  ): Promise<void> {
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('Üretim İcmali')

    worksheet.mergeCells('A1:D1')
    const titleCell = worksheet.getCell('A1')
    titleCell.value = 'ÜRETİM İCMALİ'
    titleCell.font = { size: 16, bold: true }
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' }

    worksheet.getCell('A2').value = 'İcmal No:'
    worksheet.getCell('B2').value = summaryNumber
    worksheet.getCell('A3').value = 'Üretim Tarihi:'
    worksheet.getCell('B3').value = productionDate

    let currentRow = 5

    const productionLines = [...new Set(calculations.map((c) => c.production_line))]

    for (const line of productionLines) {
      const lineCalculations = calculations.filter((c) => c.production_line === line)

      const lineHeaderCell = worksheet.getCell(`A${currentRow}`)
      lineHeaderCell.value = line
      lineHeaderCell.font = { bold: true, size: 12 }
      lineHeaderCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD9EDF7' },
      }
      currentRow++

      worksheet.getCell(`A${currentRow}`).value = 'Hammadde'
      worksheet.getCell(`B${currentRow}`).value = 'Toplam KG'
      worksheet.getRow(currentRow).font = { bold: true }
      worksheet.getRow(currentRow).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF2F2F2' },
      }
      currentRow++

      for (const calc of lineCalculations) {
        worksheet.getCell(`A${currentRow}`).value = calc.raw_material_name
        worksheet.getCell(`B${currentRow}`).value = Number(calc.total_kg.toFixed(2))
        currentRow++
      }

      currentRow++
    }

    const totalKg = calculations.reduce((sum, calc) => sum + calc.total_kg, 0)
    worksheet.getCell(`A${currentRow}`).value = 'TOPLAM:'
    worksheet.getCell(`B${currentRow}`).value = Number(totalKg.toFixed(2))
    worksheet.getRow(currentRow).font = { bold: true, size: 12 }
    currentRow++

    currentRow += 2
    worksheet.getCell(`A${currentRow}`).value = 'Ürün Detayları'
    worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 14 }
    currentRow += 2

    worksheet.getCell(`A${currentRow}`).value = 'Üretim Bandı'
    worksheet.getCell(`B${currentRow}`).value = 'Hammadde'
    worksheet.getCell(`C${currentRow}`).value = 'Ürün'
    worksheet.getCell(`D${currentRow}`).value = 'Miktar'
    worksheet.getCell(`E${currentRow}`).value = 'KG'
    worksheet.getRow(currentRow).font = { bold: true }
    worksheet.getRow(currentRow).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF2F2F2' },
    }
    currentRow++

    for (const calc of calculations) {
      for (const product of calc.products) {
        worksheet.getCell(`A${currentRow}`).value = calc.production_line
        worksheet.getCell(`B${currentRow}`).value = calc.raw_material_name
        worksheet.getCell(`C${currentRow}`).value = product.product_name
        worksheet.getCell(`D${currentRow}`).value = product.quantity
        worksheet.getCell(`E${currentRow}`).value = Number(product.kg.toFixed(2))
        currentRow++
      }
    }

    worksheet.columns = [
      { width: 25 },
      { width: 25 },
      { width: 35 },
      { width: 12 },
      { width: 12 },
    ]

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `uretim-icmali-${summaryNumber}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
  }
}

export const exportService = new ExportService()
