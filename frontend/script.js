const API_URL = "http://localhost:3000";

async function uploadImagem() {

    const input = document.getElementById("imagem");
    const mensagem = document.getElementById("mensagem");

    if (!input.files.length) {

        mensagem.textContent =
            "Selecione uma imagem.";

        return;
    }

    const formData = new FormData();

    formData.append(
        "imagem",
        input.files[0]
    );

    mensagem.textContent =
        "Enviando...";

    try {

        const response = await fetch(
            `${API_URL}/upload`,
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        mensagem.textContent =
            "Upload realizado com sucesso!";

        listarArquivos();

    } catch (error) {

        console.error(error);

        mensagem.textContent =
            "Erro: " + error.message;
    }
}

async function listarArquivos() {

    const container =
        document.getElementById("arquivos");

    container.innerHTML =
        "Carregando...";

    try {

        const response =
            await fetch(`${API_URL}/files`);

        const arquivos =
            await response.json();

        container.innerHTML = "";

        if (arquivos.length === 0) {

            container.innerHTML =
                "<p>Nenhum arquivo encontrado.</p>";

            return;
        }

        arquivos.forEach(arquivo => {

            const div =
                document.createElement("div");

            div.className = "arquivo";

            div.innerHTML = `

                <span>
                    ${arquivo.name}
                </span>

                <a
                    href="${API_URL}/download/${encodeURIComponent(arquivo.name)}"
                >
                    Download
                </a>

            `;

            container.appendChild(div);

        });

    } catch (error) {

        console.error(error);

        container.innerHTML =
            "<p>Erro ao carregar arquivos.</p>";
    }
}

listarArquivos();