const express = require("express");
const multer = require("multer");
const cors = require("cors");
const dotenv = require("dotenv");
const {
    BlobServiceClient
} = require("@azure/storage-blob");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const accountName = process.env.AZURE_STORAGE_ACCOUNT;
const containerName = process.env.AZURE_STORAGE_CONTAINER;
const sasToken = process.env.AZURE_STORAGE_SAS_TOKEN;

const blobServiceClient = new BlobServiceClient(
    `https://${accountName}.blob.core.windows.net/?${sasToken}`
);

const containerClient =
    blobServiceClient.getContainerClient(containerName);

// Multer recebe o arquivo em memória
const upload = multer({
    storage: multer.memoryStorage()
});

// Rota inicial
app.get("/", (req, res) => {
    res.json({
        message: "API Azure Blob Storage funcionando!"
    });
});

// Upload
app.post("/upload", upload.single("imagem"), async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                error: "Nenhuma imagem foi enviada."
            });
        }

        const blobName = `${Date.now()}-${req.file.originalname}`;

        const blockBlobClient =
            containerClient.getBlockBlobClient(blobName);

        await blockBlobClient.uploadData(req.file.buffer, {
            blobHTTPHeaders: {
                blobContentType: req.file.mimetype
            }
        });

        res.json({
            message: "Upload realizado com sucesso!",
            arquivo: blobName,
            url: blockBlobClient.url
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Erro ao fazer upload.",
            details: error.message
        });
    }
});

// Listar arquivos
app.get("/files", async (req, res) => {

    try {

        const files = [];

        for await (const blob of containerClient.listBlobsFlat()) {

            files.push({
                name: blob.name,
                size: blob.properties.contentLength,
                type: blob.properties.contentType
            });
        }

        res.json(files);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Erro ao listar arquivos.",
            details: error.message
        });
    }
});

// Download
app.get("/download/:filename", async (req, res) => {

    try {

        const filename = req.params.filename;

        const blobClient =
            containerClient.getBlobClient(filename);

        const exists = await blobClient.exists();

        if (!exists) {
            return res.status(404).json({
                error: "Arquivo não encontrado."
            });
        }

        const downloadResponse =
            await blobClient.download();

        res.setHeader(
            "Content-Type",
            downloadResponse.contentType || "application/octet-stream"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${filename}"`
        );

        downloadResponse.readableStreamBody.pipe(res);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Erro ao baixar arquivo.",
            details: error.message
        });
    }
});

app.listen(PORT, () => {

    console.log(`Servidor rodando em http://localhost:${PORT}`);

});