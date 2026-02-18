document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('fraud-form');
    const charCount = document.getElementById('char-count');
    const observationInput = document.getElementById('observation');
    const btnGenerate = document.getElementById('btn-generate');
    const btnCopy = document.getElementById('btn-copy');
    const btnClear = document.getElementById('btn-clear');
    const btnClearDraft = document.getElementById('btn-clear-draft');
    const draftMsg = document.getElementById('draft-msg');
    const themeToggle = document.querySelector('.theme-toggle');

    // Constants
    const STORAGE_KEY = 'fraud_alert_draft';

    // 1. Character Counter
    observationInput.addEventListener('input', () => {
        const currentLength = observationInput.value.length;
        charCount.textContent = `${currentLength}/500`;
        if (currentLength >= 500) {
            charCount.style.color = 'var(--danger-color)';
        } else {
            charCount.style.color = 'var(--text-light)';
        }
    });

    // 2. Auto-save Draft
    const saveDraft = () => {
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
            // Need to add name attributes to inputs for FormData to work
            // Since I didn't add name attributes in HTML, I'll allow mapping by ID
        });

        // Manual mapping since name attributes might be missing in my HTML implementation
        const draft = {
            date: document.getElementById('date').value,
            time: document.getElementById('time').value,
            clientId: document.getElementById('client-id').value,
            clientName: document.getElementById('client-name').value,
            destination: document.getElementById('destination').value,
            observation: observationInput.value,
            action: document.getElementById('action').value,
            responsible: document.getElementById('responsible').value,
            spamText: document.getElementById('spam-text').value,
            blockingProfile: document.getElementById('blocking-profile').value
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
        showDraftStatus('Rascunho salvo...');
    };

    const loadDraft = () => {
        const savedDraft = localStorage.getItem(STORAGE_KEY);
        if (savedDraft) {
            const draft = JSON.parse(savedDraft);
            document.getElementById('date').value = draft.date || '';
            document.getElementById('time').value = draft.time || '';
            document.getElementById('client-id').value = draft.clientId || '';
            document.getElementById('client-name').value = draft.clientName || '';
            document.getElementById('destination').value = draft.destination || '';
            observationInput.value = draft.observation || '';
            document.getElementById('action').value = draft.action || '';
            document.getElementById('responsible').value = draft.responsible || '';
            document.getElementById('spam-text').value = draft.spamText || '';
            document.getElementById('blocking-profile').value = draft.blockingProfile || '';

            // Update char count
            charCount.textContent = `${draft.observation ? draft.observation.length : 0}/500`;
        }
    };

    // Auto-save on any input change
    form.addEventListener('input', saveDraft);

    // Load draft on startup
    loadDraft();

    // 3. Draft Status
    function showDraftStatus(msg) {
        draftMsg.textContent = msg;
        setTimeout(() => {
            draftMsg.textContent = 'Rascunho salvo automaticamente';
        }, 2000);
    }

    // 3.1 Webhook Submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btnSend = document.getElementById('btn-send');
        const originalText = btnSend.innerHTML;

        // 1. Loading State
        btnSend.disabled = true;
        btnSend.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Enviando...';

        try {
            // 2. Prepare Payload
            const payload = {
                data: document.getElementById('date').value,
                hora: document.getElementById('time').value,
                cliente_id: document.getElementById('client-id').value,
                cliente_nome: document.getElementById('client-name').value,
                destino: document.getElementById('destination').value,
                observacao: observationInput.value,
                acao: document.getElementById('action').value,
                responsavel: document.getElementById('responsible').value,
                texto_spam: document.getElementById('spam-text').value,
                perfil_bloqueio: document.getElementById('blocking-profile').value,
                timestamp: new Date().toISOString()
            };

            // 3. Send Request
            const response = await fetch('https://n8n.ativos.capital/webhook/teste_antigravity', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                alert('✅ Ocorrência enviada com sucesso!');
                // Clear form and local storage
                form.reset();
                localStorage.removeItem(STORAGE_KEY);
                charCount.textContent = '0/500';
            } else {
                throw new Error('Erro na resposta do servidor');
            }
        } catch (error) {
            console.error('Erro no envio:', error);
            alert('❌ Erro ao enviar ocorrência. Verifique o console ou tente novamente.');
        } finally {
            // 4. Reset Button
            btnSend.disabled = false;
            btnSend.innerHTML = originalText;
        }
    });

    // 4. Clear Draft
    btnClearDraft.addEventListener('click', () => {
        if (confirm('Tem certeza que deseja limpar o rascunho salvo?')) {
            localStorage.removeItem(STORAGE_KEY);
            form.reset();
            charCount.textContent = '0/500';
            showDraftStatus('Rascunho limpo');
        }
    });

    // 5. Generate Summary (Simple Alert for now)
    btnGenerate.addEventListener('click', () => {
        if (!form.checkValidity()) {
            alert('Por favor, preencha todos os campos obrigatórios.');
            return;
        }
        const summary = generateSummaryText();
        alert('Resumo Gerado:\n\n' + summary);
    });

    // 6. Copy Summary
    btnCopy.addEventListener('click', () => {
        if (!form.checkValidity()) {
            alert('Por favor, preencha todos os campos obrigatórios antes de copiar.');
            return;
        }
        const summary = generateSummaryText();
        navigator.clipboard.writeText(summary).then(() => {
            const originalText = btnCopy.innerHTML;
            btnCopy.innerHTML = '<i class="ph ph-check"></i> Copiado!';
            setTimeout(() => {
                btnCopy.innerHTML = originalText;
            }, 2000);
        });
    });

    // Helper: Generate Text
    function generateSummaryText() {
        const date = document.getElementById('date').value;
        const time = document.getElementById('time').value;
        const clientId = document.getElementById('client-id').value;
        const clientName = document.getElementById('client-name').value;
        const destination = document.getElementById('destination').value;
        const obs = observationInput.value;
        const action = document.getElementById('action').value;
        const resp = document.getElementById('responsible').value;
        const spamText = document.getElementById('spam-text').value;
        const blockingProfile = document.getElementById('blocking-profile').value;

        return `🚨 REGISTRO DE FRAUDE 🚨\n\n📅 Data/Hora: ${date} às ${time}\n👤 Cliente: ${clientName} (ID: ${clientId})\n📍 Destino: ${destination}\n📝 Observação: ${obs}\n\n🚫 Spam Bloqueado: ${spamText}\n🔒 Perfil: ${blockingProfile}\n🛡️ Ação Tomada: ${action}\n👨‍💻 Responsável: ${resp}`;
    }

    // 7. Clear Form
    btnClear.addEventListener('click', () => {
        if (confirm('Tem certeza que deseja limpar todo o formulário?')) {
            form.reset();
            localStorage.removeItem(STORAGE_KEY);
            charCount.textContent = '0/500';
        }
    });

    // 8. Theme Toggle (Simple placeholder)
    themeToggle.addEventListener('click', () => {
        alert('Funcionalidade de tema escuro será implementada em breve!');
    });
});
