// Utility functions for exporting data in various formats

export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data || data.length === 0) {
    throw new Error('No data to export')
  }

  // Get headers from first object
  const headers = Object.keys(data[0])
  
  // Create CSV content
  const csvContent = [
    headers.join(','), // Header row
    ...data.map(row => 
      headers.map(header => {
        const value = row[header]
        // Handle values that might contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return value
      }).join(',')
    )
  ].join('\n')

  downloadFile(csvContent, filename, 'text/csv')
}

export const exportToJSON = (data, filename = 'export.json') => {
  if (!data) {
    throw new Error('No data to export')
  }

  const jsonContent = JSON.stringify(data, null, 2)
  downloadFile(jsonContent, filename, 'application/json')
}

export const exportToTSV = (data, filename = 'export.tsv') => {
  if (!data || data.length === 0) {
    throw new Error('No data to export')
  }

  const headers = Object.keys(data[0])
  const tsvContent = [
    headers.join('\t'),
    ...data.map(row => headers.map(header => row[header]).join('\t'))
  ].join('\n')

  downloadFile(tsvContent, filename, 'text/tab-separated-values')
}

export const exportToMarkdown = (data, filename = 'export.md') => {
  if (!data || data.length === 0) {
    throw new Error('No data to export')
  }

  const headers = Object.keys(data[0])
  const markdownContent = [
    '| ' + headers.join(' | ') + ' |',
    '| ' + headers.map(() => '---').join(' | ') + ' |',
    ...data.map(row => '| ' + headers.map(header => row[header]).join(' | ') + ' |')
  ].join('\n')

  downloadFile(markdownContent, filename, 'text/markdown')
}

const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Format pool data for export
export const formatPoolsForExport = (pools) => {
  return pools.map(pool => ({
    Pool: pool.pool,
    Base: pool.base,
    Quote: pool.quote,
    BaseReserve: pool.base_reserve,
    QuoteReserve: pool.quote_reserve,
    Source: pool.source,
    Price: ((BigInt(pool.quote_reserve) * 1000n) / BigInt(pool.base_reserve)).toString()
  }))
}

// Format holders data for export
export const formatHoldersForExport = (holders) => {
  return holders.map(holder => ({
    Address: holder.address,
    Balance: holder.balance,
    Percentage: holder.percentage || 'N/A'
  }))
}

// Format trades data for export
export const formatTradesForExport = (trades) => {
  return trades.map(trade => ({
    Timestamp: new Date(trade.ts * 1000).toISOString(),
    Pool: trade.pool,
    Side: trade.side,
    Amount: trade.amount,
    Price: trade.price,
    Type: trade.type || 'N/A'
  }))
}

