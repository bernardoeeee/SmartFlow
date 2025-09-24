document.addEventListener("DOMContentLoaded", async () => {
    if (!localStorage.getItem("Informacoes")) return;

    const dados = JSON.parse(localStorage.getItem('Informacoes'));
    const email = dados.email;


    let turma = '';
    try {
        const turmaResp = await fetch(`http://localhost:3000/alunoCriadoVisualizar/${email}`);
        const turmaData = await turmaResp.json();
        const aluno = turmaData.alunos.find(a => a.email_aluno === email);
        turma = aluno ? aluno.nome_turma : 'Não alocado';
    } catch {
        turma = 'Erro ao buscar turma';
    }


    const infoHtml = `
        <div class="Infos" id="Informacoes">
            <h2>Email: ${dados.email}</h2>
            <h2>Nome: ${dados.nome}</h2>
            <h2>Turma: ${turma}</h2>
        </div>
    `;
    document.getElementById('informacoes').innerHTML = infoHtml;


    try {
        const presResp = await fetch(`http://localhost:3000/presencas/${email}`);
        const presData = await presResp.json();
        let presHtml = `<h3>Histórico de Presenças</h3>
            <table>
                <tr><th>Data</th><th>Status</th></tr>`;
        presData.presencas.forEach(p => {
            const data = new Date(p.data_aula).toLocaleString('pt-BR');
            presHtml += `<tr>
                <td>${data}</td>
                <td>${p.presente ? 'Presente' : 'Falta'}</td>
            </tr>`;
        });
        presHtml += `</table>`;
        document.getElementById('historicoPresencas').innerHTML = presHtml;
    } catch {
        document.getElementById('historicoPresencas').innerHTML = '<p>Erro ao buscar presenças.</p>';
    }


    try {
        const notasResp = await fetch(`http://localhost:3000/avaliacoes/${email}`);
        const notasData = await notasResp.json();
        let notasHtml = `<h3>Histórico de Notas</h3>
            <table>
                <tr><th>Trimestre</th><th>Nota 1</th><th>Nota 2</th><th>Média</th></tr>`;
        notasData.avaliacoes.forEach(nota => {
            notasHtml += `<tr>
                <td>${nota.trimestre || '-'}</td>
                <td>${nota.nota1 ?? '-'}</td>
                <td>${nota.nota2 ?? '-'}</td>
                <td>${nota.media ?? '-'}</td>
            </tr>`;
        });
        notasHtml += `</table>`;
        document.getElementById('historicoNotas').innerHTML = notasHtml;
    } catch {
        document.getElementById('historicoNotas').innerHTML = '<p>Erro ao buscar notas.</p>';
    }
});

function removeAcount(event) {
    event.preventDefault();
    localStorage.removeItem('Informacoes')
    window.location.href = "../login/login.html";
}