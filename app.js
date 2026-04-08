const themeToggleButton = document.getElementById('theme-toggle');
const body = document.body;

// Função para aplicar o tema e atualizar o conteúdo do botão
const applyTheme = (theme) => {
    if (theme === 'light') {
        body.classList.add('light-mode');
        themeToggleButton.innerHTML = '🌙'; // Usa innerHTML para renderizar o ícone
    } else {
        body.classList.remove('light-mode');
        themeToggleButton.innerHTML = '☀️'; // Usa innerHTML para renderizar o ícone
    }
};

// Verifica o tema salvo no localStorage ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'dark'; // Padrão para modo escuro
    applyTheme(savedTheme);
});

// Adiciona o evento de clique ao botão
themeToggleButton.addEventListener('click', () => {
    let newTheme = body.classList.contains('light-mode') ? 'dark' : 'light';
    applyTheme(newTheme);
    localStorage.setItem('theme', newTheme);
});
