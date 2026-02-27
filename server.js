<meta name='viewport' content='width=device-width, initial-scale=1'/>const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const app = express();

app.use(cors());
app.use(express.json());

// Coloque aqui seu Access Token do Mercado Pago
const ACCESS_TOKEN = 'APP_USR-5025665895649129-022623-8b6216fd61190dfd5d73dfac9a589cb3-3096989447';

// Memória simples para controlar pagamentos (apenas para teste)
let pagamentos = {};

// Criar preferência de pagamento
app.post('/criar-preferencia', async (req, res) => {
    const { userId } = req.body;
    const body = {
        items: [{ title: "Acesso Pago", quantity: 1, unit_price: 0.10 }],
        back_urls: { success: '', failure: '', pending: '' },
        auto_return: 'approved'
    };

    try {
        const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();
        pagamentos[userId] = false; // marca como não pago
        res.json({ id: data.id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao criar preferência' });
    }
});

// Verifica se usuário pagou
app.get('/conteudo/:userId', (req, res) => {
    const userId = req.params.userId;
    if (pagamentos[userId]) {
        res.send("Pago!");
    } else {
        res.send("Você precisa pagar");
    }
});

// Webhook do Mercado Pago
app.post('/webhook', (req, res) => {
    // Para teste, marca todos os usuários como pagos
    Object.keys(pagamentos).forEach(k => pagamentos[k] = true);
    res.sendStatus(200);
});

// Porta do servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend rodando na porta ${PORT}`));