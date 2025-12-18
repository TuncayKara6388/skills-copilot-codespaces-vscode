import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  dbQuery: (sql: string, params?: any[]) => ipcRenderer.invoke('db:query', sql, params),
  dbTransaction: (queries: Array<{ sql: string; params: any[] }>) =>
    ipcRenderer.invoke('db:transaction', queries),
})

export interface ElectronAPI {
  dbQuery: (sql: string, params?: any[]) => Promise<any>
  dbTransaction: (queries: Array<{ sql: string; params: any[] }>) => Promise<any>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
