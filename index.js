document.addEventListener('DOMContentLoaded', () => {
    const profilesList = document.getElementById('profiles-list');

    // 1. Carregar lista de perfis do localStorage (se houver salvos)
    loadProfilesFromStorage();

    // 2. Lógica para navegar com os perfis na página principal
    function attachProfileClickEvents() {
        const profileLinks = document.querySelectorAll('.profile-link');
        profileLinks.forEach(link => {
            // Removemos para evitar que dupliquem ao recarregar
            link.removeEventListener('click', handleProfileClick);
            link.addEventListener('click', handleProfileClick);
        });
    }

    function handleProfileClick(e) {
        const link = e.currentTarget;
        const imgEl = link.querySelector('img');
        const nameEl = link.querySelector('figcaption');

        let imgSrc = imgEl ? imgEl.getAttribute('src') : '';
        const name = nameEl ? nameEl.textContent.trim() : '';

        // Ajusta o caminho da imagem para a página de catálogo
        if (imgSrc && !imgSrc.startsWith('http') && !imgSrc.startsWith('/') && !imgSrc.startsWith('..')) {
            imgSrc = '../../' + imgSrc;
        }

        localStorage.setItem('perfilAtivoNome', name);
        localStorage.setItem('perfilAtivoImagem', imgSrc);
    }

    attachProfileClickEvents();

    // 3. Lógica do Modal de Gerenciamento de Perfis
    const btnGerenciar = document.querySelector('.adm');
    const modal = document.getElementById('manage-modal');
    const btnCancel = document.getElementById('cancel-profiles-btn');
    const btnSave = document.getElementById('save-profiles-btn');
    const btnAdd = document.getElementById('add-profile-btn');
    const editSection = document.getElementById('edit-profiles-section');
    const avatarOptions = document.querySelectorAll('.avatar-option');
    
    const avatarModal = document.getElementById('avatar-modal');
    const editAvatarGrid = document.getElementById('edit-avatar-grid');
    const btnCancelAvatar = document.getElementById('cancel-avatar-btn');
    let currentEditingProfileIndex = null;

    // Avatares disponíveis na pasta assets
    const availableAvatars = [
        'assets/perfil-1.jpg',
        'assets/perfil-2.jpg',
        'assets/perfil-3.png',
        'assets/perfil-4.png',
        'assets/perfil-4.jpg'
    ];

    // Popula o grid de avatares do modal de edição
    if (editAvatarGrid) {
        availableAvatars.forEach(src => {
            const img = document.createElement('img');
            img.src = src;
            img.className = 'avatar-option';
            img.setAttribute('data-src', src);
            img.alt = 'Opção de Avatar';
            img.onerror = () => { img.style.display = 'none'; }; // Esconde se a extensão (.jpg/.png) não existir
            
            img.addEventListener('click', () => {
                if (currentEditingProfileIndex !== null) {
                    const profileImg = editSection.querySelector(`.current-edit-avatar[data-index="${currentEditingProfileIndex}"]`);
                    if (profileImg) {
                        profileImg.setAttribute('src', src);
                    }
                    avatarModal.classList.add('hidden');
                }
            });
            
            editAvatarGrid.appendChild(img);
        });
    }

    if (btnCancelAvatar) {
        btnCancelAvatar.addEventListener('click', () => {
            avatarModal.classList.add('hidden');
        });
    }

    // Abrir Modal e mostrar perfis para editar
    btnGerenciar.addEventListener('click', (e) => {
        e.preventDefault();
        
        editSection.innerHTML = ''; // Limpa antes de popular
        const profiles = profilesList.querySelectorAll('li');
        
        profiles.forEach((li, index) => {
            const img = li.querySelector('img').getAttribute('src');
            const name = li.querySelector('figcaption').textContent;
            
            const editItem = document.createElement('div');
            editItem.className = 'edit-profile-item';
            
            editItem.innerHTML = `
                <img src="${img}" class="current-edit-avatar" data-index="${index}" alt="Avatar atual" title="Clique para trocar a foto">
                <input type="text" data-index="${index}" value="${name}" class="edit-name-input">
                <button type="button" class="btn-delete-profile" data-index="${index}" title="Excluir perfil">🗑️</button>
            `;
            editSection.appendChild(editItem);
        });

        // Adiciona evento para abrir o modal de seleção de avatar ao clicar na foto
        const currentEditAvatars = editSection.querySelectorAll('.current-edit-avatar');
        currentEditAvatars.forEach(avatar => {
            avatar.addEventListener('click', function() {
                currentEditingProfileIndex = this.getAttribute('data-index');
                avatarModal.classList.remove('hidden');
            });
        });

        // Adiciona evento para excluir perfil
        const deleteButtons = editSection.querySelectorAll('.btn-delete-profile');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = this.getAttribute('data-index');
                const allProfiles = profilesList.querySelectorAll('li');
                if (allProfiles[idx] && confirm('Tem certeza que deseja excluir este perfil?')) {
                    allProfiles[idx].remove(); // Remove da página principal
                    saveProfilesToStorage(); // Salva a alteração para não voltar ao recarregar
                    btnGerenciar.click(); // Recarrega a aba de gerenciamento para refletir a exclusão
                }
            });
        });

        modal.classList.remove('hidden');
    });

    // Fechar Modal
    btnCancel.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // Lógica para selecionar o avatar visualmente no "Novo Perfil"
    avatarOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            avatarOptions.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
        });
    });

    // Criar o Novo Perfil
    btnAdd.addEventListener('click', () => {
        const newNameInput = document.getElementById('new-profile-name');
        const newName = newNameInput.value.trim();
        const selectedAvatar = document.querySelector('.avatar-option.selected').getAttribute('data-src');

        if (newName) {
            // Adiciona fisicamente o elemento à lista HTML
            const li = document.createElement('li');
            li.innerHTML = `
                <a href="assets/catalogo/catalogo.html" class="profile-link">
                  <figure>
                    <img src="${selectedAvatar}" alt="Foto de ${newName}">
                    <figcaption>${newName}</figcaption>
                  </figure>
                </a>
            `;
            profilesList.appendChild(li);
            
            newNameInput.value = ''; // Reseta o input
            saveProfilesToStorage(); // Salva a lista de perfis permanentemente
            attachProfileClickEvents(); // Permite que o novo perfil seja clicável
            
            // Dispara novamente o evento do menu para atualizar a lista na tela de edição
            btnGerenciar.click(); 
        } else {
            alert('Por favor, insira um nome para o perfil.');
        }
    });

    // Salvar todas as edições de nomes e fotos de perfis já existentes
    btnSave.addEventListener('click', () => {
        const inputs = editSection.querySelectorAll('.edit-name-input');
        const profiles = profilesList.querySelectorAll('li');
        
        inputs.forEach(input => {
            const index = input.getAttribute('data-index');
            const newName = input.value.trim();
            
            const profileImg = editSection.querySelector(`.current-edit-avatar[data-index="${index}"]`);
            const newImg = profileImg ? profileImg.getAttribute('src') : null;

            if (newName && profiles[index]) {
                profiles[index].querySelector('figcaption').textContent = newName;
                if (newImg) {
                    profiles[index].querySelector('img').setAttribute('src', newImg);
                }
            }
        });

        saveProfilesToStorage();
        modal.classList.add('hidden');
    });

    // 4. Lógica de Persistência (salva os perfis renderizados)
    function saveProfilesToStorage() {
        const profiles = [];
        profilesList.querySelectorAll('li').forEach(li => {
            profiles.push({
                name: li.querySelector('figcaption').textContent,
                img: li.querySelector('img').getAttribute('src')
            });
        });
        localStorage.setItem('savedProfilesList', JSON.stringify(profiles));
    }

    // Carrega a lista quando o usuário retorna à index.html
    function loadProfilesFromStorage() {
        const saved = localStorage.getItem('savedProfilesList');
        if (saved) {
            const profiles = JSON.parse(saved);
            profilesList.innerHTML = ''; // Limpa os hardcoded antes de carregar
            profiles.forEach(p => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <a href="assets/catalogo/catalogo.html" class="profile-link">
                      <figure>
                        <img src="${p.img}" alt="Foto de ${p.name}">
                        <figcaption>${p.name}</figcaption>
                      </figure>
                    </a>
                `;
                profilesList.appendChild(li);
            });
        }
    }
});