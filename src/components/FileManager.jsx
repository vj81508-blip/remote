import { useState } from "react"
import "./FileManager.css"

function FileManager() {
  const [files, setFiles] = useState([
    { id: 1, name: "report.pdf", size: "2 MB" },
    { id: 2, name: "image.png", size: "1.5 MB" }
  ])

  const handleUpload = (event) => {
    const uploaded = event.target.files[0]
    if (uploaded) {
      setFiles([...files, { id: files.length + 1, name: uploaded.name, size: `${(uploaded.size/1024/1024).toFixed(2)} MB` }])
    }
  }

  const handleDownload = (file) => {
    alert(`Downloading ${file.name}`)
    // TODO: backend API call for download
  }

  return (
    <div className="file-manager">
      <h2>Remote File Manager</h2>

      <div className="upload-box">
        <input type="file" onChange={handleUpload} />
      </div>

      <table>
        <thead>
          <tr>
            <th>File Name</th>
            <th>Size</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.id}>
              <td>{file.name}</td>
              <td>{file.size}</td>
              <td>
                <button onClick={() => handleDownload(file)}>⬇ Download</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default FileManager
