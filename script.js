/**
 * Personal Learning Roadmap Tracker
 * Pure Vanilla JS Implementation
 */

// --- Data & State ---

const STORAGE_KEY = 'learningRoadmapData';

// Initial Data Seed (Used if no local storage found)
const initialData = {
    rootId: 'root',
    topics: {
        'root': {
            id: 'root',
            title: '2026-7',
            childrenIds: ['topic-1', 'topic-2', 'topic-3'],
            items: [] // Root items (optional)
        },
        'topic-1': {
            id: 'topic-1',
            title: 'Leetcode/HackerRank',
            childrenIds: [],
            items: [
                { id: 'item-1-1', title: 'Valid Palindrome', difficulty: 'Easy', completed: true, starred: false, link: 'https://leetcode.com/problems/valid-palindrome/' },
                { id: 'item-1-2', title: 'Two Sum II', difficulty: 'Medium', completed: false, starred: true, link: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/' },
                { id: 'item-1-3', title: '3Sum', difficulty: 'Medium', completed: false, starred: false, link: 'https://leetcode.com/problems/3sum/' },
                { id: 'item-1-4', title: 'Container With Most Water', difficulty: 'Medium', completed: false, starred: false, link: 'https://leetcode.com/problems/container-with-most-water/' },
                { id: 'item-1-5', title: 'Trapping Rain Water', difficulty: 'Hard', completed: false, starred: true, link: '#' }
            ]
        },
        'topic-2': {
            id: 'topic-2',
            title: 'Learn Ethereum',
            childrenIds: [],
            items: [
                { id: 'item-2-1', title: 'Buidl Guidl', difficulty: 'Medium', completed: false, starred: true, link: '#' },
                { id: 'item-2-2', title: 'Speedrun Ethereum', difficulty: 'Medium', completed: false, starred: true, link: '#' },
                { id: 'item-2-3', title: 'CryptoZombies', difficulty: 'Easy', completed: true, starred: false, link: '#' },
                { id: 'item-2-4', title: 'Alchemy University', difficulty: 'Medium', completed: false, starred: false, link: '#' }
            ]
        },
        'topic-3': {
            id: 'topic-3',
            title: 'Machine Learning',
            childrenIds: ['topic-3-1'],
            items: [
                { id: 'item-3-1', title: 'Andrew Ng Coursera', difficulty: 'Medium', completed: false, starred: true, link: '#' },
                { id: 'item-3-2', title: 'Fast.ai Practical JL', difficulty: 'Medium', completed: false, starred: false, link: '#' }
            ]
        },
        'topic-3-1': {
            id: 'topic-3-1',
            title: 'Neural Networks',
            childrenIds: [],
            items: [
                { id: 'item-3-1-1', title: 'Build from Scratch', difficulty: 'Hard', completed: false, starred: true, link: '#' }
            ]
        }
    }
};

class App {
    constructor() {
        this.data = this.loadData();
        this.currentView = 'tree'; // 'tree' or 'detail'
        this.currentTopicId = null;

        this.init();
    }

    init() {
        this.renderTree();
        this.bindEvents();
    }

    loadData() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
        return JSON.parse(JSON.stringify(initialData)); // Deep copy
    }

    saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    }

    resetProgress() {
        // Custom Confirm
        this.showModal('confirm', 'Reset All Progress?', 'Are you sure you want to reset all progress? This cannot be undone.', '', (result) => {
            if (result) {
                localStorage.removeItem(STORAGE_KEY);
                this.data = JSON.parse(JSON.stringify(initialData));
                this.currentView = 'tree';
                this.renderTree();
                this.showTreeView();
            }
        });
    }

    bindEvents() {
        document.getElementById('modal-cancel-btn').addEventListener('click', () => this.closeModal(false));
        document.getElementById('modal-confirm-btn').addEventListener('click', () => this.closeModal(true));

        // Close on overlay click
        document.getElementById('modal-overlay').addEventListener('click', (e) => {
            if (e.target.id === 'modal-overlay') this.closeModal(false);
        });

        // Enter key in modal input
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && this.isModalOpen) {
                this.closeModal(true);
            }
            if (e.key === 'Escape' && this.isModalOpen) {
                this.closeModal(false);
            }
        });
    }

    // --- Modal System ---

    showModal(type, title, message = '', initialValue = '', callback) {
        this.isModalOpen = true;
        this.modalCallback = callback;
        const overlay = document.getElementById('modal-overlay');
        const titleEl = document.getElementById('modal-title');
        const bodyEl = document.getElementById('modal-body');
        const confirmBtn = document.getElementById('modal-confirm-btn');

        titleEl.textContent = title;
        bodyEl.innerHTML = ''; // Clear previous

        if (type === 'confirm') {
            bodyEl.textContent = message;
            confirmBtn.className = 'btn btn-danger';
            confirmBtn.innerHTML = 'Delete';
        } else if (type === 'prompt') {
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'modal-input';
            input.value = initialValue;
            input.id = 'modal-input-field';
            bodyEl.appendChild(input);
            confirmBtn.className = 'btn btn-primary';
            confirmBtn.innerHTML = 'Add';
            setTimeout(() => input.focus(), 100);
        }

        overlay.classList.add('active');
    }

    closeModal(isConfirmed) {
        if (!this.isModalOpen) return;

        const overlay = document.getElementById('modal-overlay');
        overlay.classList.remove('active');
        this.isModalOpen = false;

        let result = null;
        if (isConfirmed) {
            const input = document.getElementById('modal-input-field');
            if (input) {
                result = input.value.trim();
            } else {
                result = true;
            }
        } else {
            result = null; // Cancelled
        }

        if (this.modalCallback) {
            this.modalCallback(result);
            this.modalCallback = null;
        }
    }

    // --- Helpers ---

    generateId() {
        return 'id-' + Math.random().toString(36).substr(2, 9);
    }

    getTopicProgress(topicId) {
        const topic = this.data.topics[topicId];
        if (!topic) return 0;

        let total = 0;
        let completed = 0;

        // Count items in this topic
        if (topic.items && topic.items.length > 0) {
            total += topic.items.length;
            completed += topic.items.filter(i => i.completed).length;
        }

        // Recursively count children (Weighted average or simple sum? Let's do simple recursive item count)
        // Actually, let's keep it simple: Progress of a node = (own items completed + child nodes completion) / (1 + child nodes) 
        // OR better: All items in subtree.

        return this.calculateSubtreeProgress(topicId);
    }

    calculateSubtreeProgress(topicId) {
        let itemsTotal = 0;
        let itemsCompleted = 0;

        const traverse = (tid) => {
            const t = this.data.topics[tid];
            if (!t) return;

            if (t.items) {
                itemsTotal += t.items.length;
                itemsCompleted += t.items.filter(i => i.completed).length;
            }
            if (t.childrenIds) {
                t.childrenIds.forEach(childId => traverse(childId));
            }
        };

        traverse(topicId);

        if (itemsTotal === 0) return 0;
        return Math.round((itemsCompleted / itemsTotal) * 100);
    }

    // --- Render Logic ---

    showTreeView() {
        document.getElementById('tree-view').classList.remove('hidden');
        document.getElementById('tree-view').classList.add('active');
        document.getElementById('detail-view').classList.remove('active');
        document.getElementById('detail-view').classList.add('hidden');
        this.currentView = 'tree';
        this.renderTree(); // Re-render to update progress bars
    }

    showDetailView(topicId) {
        this.currentTopicId = topicId;
        document.getElementById('tree-view').classList.remove('active');
        document.getElementById('tree-view').classList.add('hidden');
        document.getElementById('detail-view').classList.remove('hidden');
        document.getElementById('detail-view').classList.add('active');
        this.currentView = 'detail';
        this.renderDetail();
    }

    renderTree() {
        const treeRoot = document.getElementById('roadmap-tree');
        treeRoot.innerHTML = '';

        const ul = document.createElement('ul');
        ul.appendChild(this.createNodeElement(this.data.rootId));
        treeRoot.appendChild(ul);
    }

    createNodeElement(topicId) {
        const topic = this.data.topics[topicId];
        if (!topic) return document.createElement('li');

        const li = document.createElement('li');

        // Node Content Card
        const nodeDiv = document.createElement('div');
        nodeDiv.className = 'node-content';

        // Title
        const title = document.createElement('div');
        title.className = 'node-title';
        title.textContent = topic.title;
        title.onclick = () => this.showDetailView(topicId);

        // Progress Bar
        const progress = this.getTopicProgress(topicId);
        const progressDiv = document.createElement('div');
        progressDiv.className = 'node-progress';
        progressDiv.innerHTML = `<div class="node-progress-fill" style="width: ${progress}%"></div>`;

        // Text Progress
        const progressText = document.createElement('div');
        progressText.style.fontSize = '0.75rem';
        progressText.style.color = '#888';
        progressText.style.marginTop = '4px';
        progressText.textContent = `${progress}% Complete`;

        // Actions (Add Child, Delete)
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'node-actions';

        const addBtn = document.createElement('button');
        addBtn.className = 'btn btn-sm btn-secondary';
        addBtn.title = 'Add Child Topic';
        addBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
        addBtn.onclick = (e) => { e.stopPropagation(); this.addTopic(topicId); };

        actionsDiv.appendChild(addBtn);

        // Only allow deleting non-root nodes
        if (topicId !== this.data.rootId) {
            const delBtn = document.createElement('button');
            delBtn.className = 'btn btn-sm btn-danger';
            delBtn.title = 'Delete Topic';
            delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
            delBtn.onclick = (e) => { e.stopPropagation(); this.deleteTopic(topicId); };
            actionsDiv.appendChild(delBtn);
        }

        nodeDiv.appendChild(title);
        nodeDiv.appendChild(progressDiv);
        nodeDiv.appendChild(progressText);
        nodeDiv.appendChild(actionsDiv);

        li.appendChild(nodeDiv);

        // Children
        if (topic.childrenIds && topic.childrenIds.length > 0) {
            const ul = document.createElement('ul');
            topic.childrenIds.forEach(childId => {
                ul.appendChild(this.createNodeElement(childId));
            });
            li.appendChild(ul);
        }

        return li;
    }

    // --- Detail View Logic ---

    renderDetail() {
        const topic = this.data.topics[this.currentTopicId];
        if (!topic) return;

        document.getElementById('detail-title').textContent = topic.title;

        // Calculate ONLY local items progress for the header text, or subtree?
        // Usually detailed view shows specific completion of THIS list.
        const total = topic.items.length;
        const completed = topic.items.filter(i => i.completed).length;
        const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

        document.getElementById('detail-progress-bar').style.width = `${pct}%`;
        document.getElementById('detail-progress-text').textContent = `${completed}/${total} Items Completed`;

        // Render Table
        const tbody = document.getElementById('items-table-body');
        tbody.innerHTML = '';

        topic.items.forEach(item => {
            const tr = document.createElement('tr');

            // Status Checkbox
            const tdStatus = document.createElement('td');
            tdStatus.className = 'col-status';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = item.completed;
            checkbox.onchange = () => this.toggleItem(topic.id, item.id);
            tdStatus.appendChild(checkbox);

            // Star
            const tdStar = document.createElement('td');
            tdStar.className = 'col-star';
            const starBtn = document.createElement('button');
            starBtn.className = `star-btn ${item.starred ? 'active' : ''}`;
            starBtn.innerHTML = item.starred ? '<i class="fa-solid fa-star"></i>' : '<i class="fa-regular fa-star"></i>';
            starBtn.onclick = () => this.toggleStar(topic.id, item.id);
            tdStar.appendChild(starBtn);

            // Item Name
            const tdItem = document.createElement('td');
            tdItem.className = 'col-item';
            tdItem.textContent = item.title;
            if (item.link && item.link !== '#') {
                // Optional: Make title clickable or leave it for resources icon
            }

            // Difficulty
            const tdDiff = document.createElement('td');
            tdDiff.className = 'col-difficulty';
            const badge = document.createElement('span');
            badge.className = `badge badge-${item.difficulty.toLowerCase()}`;
            badge.textContent = item.difficulty;
            tdDiff.appendChild(badge);

            // Resources
            const tdRes = document.createElement('td');
            tdRes.className = 'col-resources';
            if (item.link && item.link !== '#') {
                const link = document.createElement('a');
                link.href = item.link;
                link.target = '_blank';
                link.rel = 'noopener noreferrer'; // Security: Prevent reverse tabnabbing
                link.className = 'resource-link';
                link.innerHTML = '<i class="fa-solid fa-up-right-from-square"></i>';
                tdRes.appendChild(link);
            } else {
                tdRes.innerHTML = '<span style="color:#555">-</span>';
            }

            // Actions (Delete)
            const tdAction = document.createElement('td');
            tdAction.className = 'col-actions';
            const delBtn = document.createElement('button');
            delBtn.className = 'btn btn-sm btn-danger delete-icon';
            delBtn.innerHTML = '<i class="fa-solid fa-times"></i>';
            delBtn.title = 'Remove Item';
            delBtn.onclick = () => this.deleteItem(topic.id, item.id);
            tdAction.appendChild(delBtn);

            tr.appendChild(tdStatus);
            tr.appendChild(tdStar);
            tr.appendChild(tdItem);
            tr.appendChild(tdDiff);
            tr.appendChild(tdRes);
            tr.appendChild(tdAction);

            tbody.appendChild(tr);
        });
    }

    // --- Actions ---

    toggleItem(topicId, itemId) {
        const topic = this.data.topics[topicId];
        const item = topic.items.find(i => i.id === itemId);
        if (item) {
            item.completed = !item.completed;
            this.saveData();
            this.renderDetail();
        }
    }

    toggleStar(topicId, itemId) {
        const topic = this.data.topics[topicId];
        const item = topic.items.find(i => i.id === itemId);
        if (item) {
            item.starred = !item.starred;
            this.saveData();
            this.renderDetail();
        }
    }

    handleAddItem() {
        const nameInput = document.getElementById('new-item-name');
        const diffInput = document.getElementById('new-item-difficulty');
        const linkInput = document.getElementById('new-item-link');

        if (!nameInput.value.trim()) return;

        let linkValue = linkInput.value.trim();
        // Security: Prevent javascript: (XSS) and ensure protocol
        if (linkValue && !linkValue.match(/^https?:\/\//i) && !linkValue.startsWith('#')) {
            // Block javascript: explicitly
            if (linkValue.toLowerCase().startsWith('javascript:')) {
                linkValue = '#';
            } else {
                // Assume incomplete URL and prepend https://
                linkValue = 'https://' + linkValue;
            }
        } else if (!linkValue) {
            linkValue = '#';
        }

        const newItem = {
            id: this.generateId(),
            title: nameInput.value.trim(),
            difficulty: diffInput.value,
            link: linkValue,
            completed: false,
            starred: false
        };

        this.addItem(this.currentTopicId, newItem);

        // Reset form
        nameInput.value = '';
        linkInput.value = '';
    }

    addItem(topicId, item) {
        if (!this.data.topics[topicId].items) {
            this.data.topics[topicId].items = [];
        }
        this.data.topics[topicId].items.push(item);
        this.saveData();
        this.renderDetail();
    }

    deleteItem(topicId, itemId) {
        this.showModal('confirm', 'Delete Item?', 'Are you sure you want to remove this item?', '', (result) => {
            if (result) {
                const topic = this.data.topics[topicId];
                topic.items = topic.items.filter(i => i.id !== itemId);
                this.saveData();
                this.renderDetail();
            }
        });
    }

    addTopic(parentId) {
        this.showModal('prompt', 'New Topic Title', '', '', (title) => {
            if (title) {
                const newId = this.generateId();

                // Create New Topic
                this.data.topics[newId] = {
                    id: newId,
                    title: title,
                    childrenIds: [],
                    items: []
                };

                // Link to Parent
                const parent = this.data.topics[parentId];
                if (!parent.childrenIds) parent.childrenIds = [];
                parent.childrenIds.push(newId);

                this.saveData();
                this.renderTree();
            }
        });
    }

    deleteTopic(topicId) {
        if (topicId === 'root') {
            alert("Cannot delete root topic.");
            return;
        }

        this.showModal('confirm', 'Delete Topic?', 'Are you sure you want to delete this topic and all its children?', '', (result) => {
            if (result) {
                // Remove from parent's children list
                let parentFound = false;
                for (const key in this.data.topics) {
                    const t = this.data.topics[key];
                    if (t.childrenIds && t.childrenIds.includes(topicId)) {
                        t.childrenIds = t.childrenIds.filter(id => id !== topicId);
                        parentFound = true;
                        break;
                    }
                }

                if (parentFound) {
                    this.deleteTopicDataRecursively(topicId);

                    this.saveData();
                    this.renderTree();
                }
            }
        });
    }

    deleteTopicDataRecursively(topicId) {
        const topic = this.data.topics[topicId];
        if (!topic) return;

        if (topic.childrenIds) {
            topic.childrenIds.forEach(childId => this.deleteTopicDataRecursively(childId));
        }

        delete this.data.topics[topicId];
    }
}

// Initialize App
const app = new App();
