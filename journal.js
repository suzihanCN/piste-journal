// 笔记与视频在同一笔 IndexedDB 事务内提交，元数据列表不会读取视频字节。
const journalStore = (() => {
  let connection
  function open() {
    if (!connection) connection = new Promise((resolve,reject) => {
      const req = indexedDB.open('piste.web.journal',1)
      req.onupgradeneeded = () => {
        req.result.createObjectStore('notes',{keyPath:'id'})
        req.result.createObjectStore('clips')
      }
      req.onerror = () => { connection = null; reject(req.error) }
      req.onsuccess = () => {req.result.onversionchange=()=>{req.result.close();connection=null};resolve(req.result)}
    })
    return connection
  }
  async function read(store,fn) {
    const db=await open()
    return new Promise((resolve,reject)=>{
      const req=fn(db.transaction(store).objectStore(store))
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
    })
  }
  async function change(fn) {
    const db=await open()
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['notes','clips'],'readwrite')
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||new Error('未保存'));tx.onerror=()=>{}
      fn(tx.objectStore('notes'),tx.objectStore('clips'))
    })
  }
  return {
    async list(){const rows=await read('notes',s=>s.getAll());return rows.sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated)},
    get:id=>read('notes',s=>s.get(id)),clip:id=>read('clips',s=>s.get(id)),
    async save(record,blob,previous){
      let conflict=false
      try {await change((notes,clips)=>{
        const req=notes.get(record.id)
        req.onsuccess=()=>{
          if(req.result?.updated!==previous){conflict=true;notes.transaction.abort();return}
          notes.put(record);if(blob)clips.put(blob,record.id)
        }
      })}catch(err){if(conflict)throw new Error('conflict');throw err}
    },
    remove(id){return change((notes,clips)=>{notes.delete(id);clips.delete(id)})}
  }
})()
