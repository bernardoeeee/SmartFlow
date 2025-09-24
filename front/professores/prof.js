async function carregarTurmas() {
    const info = JSON.parse(localStorage.getItem('Informacoes'));
    const email_prof = info.email;
    console.log(email_prof);
    const resp = await fetch(`http://localhost:3000/turmasPorProfessor/${email_prof}`);
    const data = await resp.json();
    const select = document.createElement('select');
    select.id = 'selectTurma';
    select.innerHTML = `
        <option class="selectTurmas" value="">Selecione a turma</option>
    `;
    data.turmas.forEach(turma => {
        select.innerHTML += `<option value="${turma.nome_turma}">${turma.nome_turma}</option>`;
    });
    document.getElementById('selectContainer').appendChild(select);

    select.addEventListener('change', () => mostrarDadosTurma(select.value));
    select.addEventListener('change', () => lançarNotas(select.value));
}

async function mostrarDadosTurma(nome_turma) {
    const dadosDiv = document.getElementById('dadosTurma');
    if (!nome_turma) {
        dadosDiv.innerHTML = '';
        return;
    }


    const alunosResp = await fetch(`http://localhost:3000/alunosPorTurma/${nome_turma}`);
    const alunosData = await alunosResp.json();


    let html = `
        <h2>Chamada</h2>
        <form id="formChamada">
        <table>
            <tr><th>Nome</th><th>Email</th><th>Presente?</th></tr>
    `;
    alunosData.alunos.forEach(aluno => {
        html += `
            <tr>
                <td>${aluno.nome}</td>
                <td>${aluno.email_aluno}</td>
                <td>
                    <input type="checkbox" name="presente" value="${aluno.email_aluno}" checked>
                </td>
            </tr>
        `;
    });
    html += `</table>
        <button class="RegChamada" type="submit">Registrar Chamada</button>
        </form>
    `;

    dadosDiv.innerHTML = html;

    document.getElementById('formChamada').onsubmit = async function (event) {
        event.preventDefault();
        const presentes = Array.from(document.querySelectorAll('input[name="presente"]')).map(cb => ({
            email_aluno: cb.value,
            presente: cb.checked
        }));

        for (const aluno of presentes) {
            await fetch('http://localhost:3000/chamadaAlunos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(aluno)
            });
        }
        alert('Chamada registrada!');
    };
}


async function lançarNotas(nome_turma) {
    const lançarNotas = document.getElementById('lançarNotas');
    if (!nome_turma) {
        lançarNotas.innerHTML = '';
        return;
    }
    const notasResp = await fetch(`http://localhost:3000/alunosPorTurma/${nome_turma}`);
    const notasData = await notasResp.json();

    let html = `
        <h2>Notas</h2>
        <form id="formNotas">
        <table>
            <tr><th>Nome</th><th>Email</th><th>Nota 1</th><th>Nota 2</th><th>Média</th></tr>
    `;
    notasData.alunos.forEach(aluno => {
        html += `
    <tr>
        <td>${aluno.nome}</td>
        <td>${aluno.email_aluno}</td>
        <td>
            <input type="number" name="nota1" data-email="${aluno.email_aluno}" step="0.5" min="0" max="10">
        </td>
        <td>
            <input type="number" name="nota2" data-email="${aluno.email_aluno}" step="0.5" min="0" max="10">
        </td>
        <td>
            <input type="number" name="media" data-email="${aluno.email_aluno}" readonly>
        </td>
    </tr>
    `;
    });


    html += `</table>
        <button class="RegChamada" type="submit">Registrar Notas</button>
        </form>
    `;

    lançarNotas.innerHTML = html;

    document.querySelectorAll('input[name="nota1"], input[name="nota2"]').forEach(input => {
        input.addEventListener('input', function () {
            const email = this.dataset.email;
            const nota1 = parseFloat(document.querySelector(`input[name="nota1"][data-email="${email}"]`).value) || 0;
            const nota2 = parseFloat(document.querySelector(`input[name="nota2"][data-email="${email}"]`).value) || 0;
            const media = ((nota1 + nota2) / 2).toFixed(2);
            document.querySelector(`input[name="media"][data-email="${email}"]`).value = media;
        });
    });

    document.getElementById('formNotas').onsubmit = async function (event) {
        event.preventDefault();
        const nome_turma = document.getElementById('selectTurma').value;

        const linhas = document.querySelectorAll('#formNotas tr');
        for (let i = 1; i < linhas.length; i++) {
            const tds = linhas[i].querySelectorAll('td');
            if (tds.length === 0) continue;
            const email_aluno = tds[1].textContent;
            const nota1 = parseFloat(linhas[i].querySelector('input[name="nota1"]').value) || 0;
            const nota2 = parseFloat(linhas[i].querySelector('input[name="nota2"]').value) || 0;
            const media = parseFloat(linhas[i].querySelector('input[name="media"]').value) || 0;

            await fetch(`http://localhost:3000/lancarNota/${nome_turma}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email_aluno, nota1, nota2, media })
            });
        }
        alert('Notas lançadas!');
    };
}
document.addEventListener('DOMContentLoaded', carregarTurmas);


function removeAcount(event) {
    event.preventDefault();
    localStorage.removeItem('Informacoes')
    window.location.href = "../login/login.html";
}