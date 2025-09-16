document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.querySelector('#feedbackTable tbody');
    const addRowBtn = document.getElementById('addRowBtn');
    const exportBtn = document.getElementById('exportBtn');
    const STORAGE_KEY = 'feedbackTableData';

    const customerList = [
        "Dr. Algin", "Dr. Clever-Fischer", "Dental-Fit", "Dr. Franke", "Dr. Leopold", "Dr. Sattelberg", "Dr. Dröge", "Dr. Eckhardt", 
        "Dr. Fischer Stephan", "Dr. Frantz+Lipps", "Dr. Fries", "Dr. Greiner", "Dr. Grünewald", "Dr. Hachmeister", "Dr. Helbing", 
        "Dr. Hürter", "Dr. Jozic", "Dr. Käsdorf", "Dr. Kamphuis", "Dr. Kraus-Guillou", "Dr. Khaw", "KBK allgemein", "Dr. Klossok", 
        "Kluge Andreas", "Dr. Kröll", "Dr. Kramann", "Dr. Lütticke", "Dr. Löw", "Dr. Maier", "Dr. Mand", "Dr. Maziewski", "Dr. Nguy", 
        "Dr. Retterath", "Dr. Rosswag", "Dr. Sandhöfer", "Dr. Schäfer/Horn KNr.1229", "Dr. Schäfer Sabine KNr.1033", 
        "Dr. Schneider Antje", "Dr. Schumacher St. Sebastian", "Dr. Schumacher Vallendar", "Dr. Schütte-Lichtenberg", 
        "Dr. Schweitzer", "Dr. Teschke", "Dr. Thiemann", "Dr. Wagner", "Dr. Westphal", "Dr. Wickmann", "Dr. Zakri"
    ];

    const categories = [
        "planung", "konstruktion", "passgenauigkeit", "farbgestaltung", 
        "aesthetik", "zahnstellung", "funktion", "artikulation", 
        "kontaktpunkt", "approximal", "absprachen"
    ];

    let tableData = [];

    // --- DATA HANDLING ---
    const loadData = () => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return [];
            try {
                return JSON.parse(data);
            } catch (_) {
                return [];
            }
        } catch (_) {
            // localStorage may be unavailable (e.g., private mode)
            return [];
        }
    };

    const saveData = () => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tableData));
        } catch (_) {
            // Ignore storage errors so UI continues to work
        }
    };

    // --- RENDER FUNCTIONS ---
    const renderTable = () => {
        tableBody.innerHTML = '';
        if (tableData.length === 0) {
            // Optional: Show a message when the table is empty
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="15" class="text-center text-muted">Noch keine Einträge vorhanden. Fügen Sie eine neue Zeile hinzu!</td>`;
            tableBody.appendChild(tr);
        } else {
            tableData.forEach(rowData => {
                const tr = createRowElement(rowData);
                tableBody.appendChild(tr);
            });
        }
    };

    const createRowElement = (rowData) => {
        const tr = document.createElement('tr');
        tr.dataset.id = rowData.id;

        // 1. Customer Cell
        const kundeCell = document.createElement('td');
        const kundeSpan = document.createElement('span');
        kundeSpan.className = 'editable-text';
        kundeSpan.textContent = rowData.kunde;
        kundeCell.appendChild(kundeSpan);

        // 2. Date Cell
        const datumCell = document.createElement('td');
        datumCell.textContent = rowData.datum || '';
        datumCell.className = 'text-muted';

        // 3. Overall Status Cell
        const insgesamtCell = document.createElement('td');
        insgesamtCell.innerHTML = `
            <div class="btn-group btn-group-sm status-buttons" role="group">
                <button type="button" class="btn btn-outline-success btn-positive ${rowData.insgesamt === 'positiv' ? 'active' : ''}" data-status="positiv" title="Positiv"><i class="fas fa-thumbs-up"></i></button>
                <button type="button" class="btn btn-outline-warning btn-medium ${rowData.insgesamt === 'mittel' ? 'active' : ''}" data-status="mittel" title="Mittel"><i class="fas fa-meh"></i></button>
                <button type="button" class="btn btn-outline-danger btn-negative ${rowData.insgesamt === 'negativ' ? 'active' : ''}" data-status="negativ" title="Negativ"><i class="fas fa-thumbs-down"></i></button>
                <button type="button" class="btn btn-outline-secondary btn-none ${rowData.insgesamt === 'keine' ? 'active' : ''}" data-status="keine" title="Keine Angabe"><i class="fas fa-question"></i></button>
            </div>`;

        tr.appendChild(kundeCell);
        tr.appendChild(datumCell);
        tr.appendChild(insgesamtCell);
        
        // 4. Star Rating Cells with Positive/Negative Toggle
        categories.forEach(cat => {
            const td = document.createElement('td');
            td.dataset.category = cat;
            
            const containerDiv = document.createElement('div');
            containerDiv.className = 'rating-container';
            
            const ratingValue = rowData[cat] || 'keine'; // 'positiv', 'negativ', 'keine'
            
            // Button group for positive/negative
            const buttonGroup = document.createElement('div');
            buttonGroup.className = 'btn-group btn-group-sm rating-buttons';
            buttonGroup.setAttribute('role', 'group');
            buttonGroup.innerHTML = `
                <button type="button" class="btn btn-outline-success btn-rating-positive ${ratingValue === 'positiv' ? 'active' : ''}" data-category="${cat}" data-value="positiv" title="Positiv">
                    <i class="fas fa-thumbs-up"></i>
                </button>
                <button type="button" class="btn btn-outline-danger btn-rating-negative ${ratingValue === 'negativ' ? 'active' : ''}" data-category="${cat}" data-value="negativ" title="Negativ">
                    <i class="fas fa-thumbs-down"></i>
                </button>
            `;
            
            containerDiv.appendChild(buttonGroup);
            td.appendChild(containerDiv);
            tr.appendChild(td);
        });

        // 5. Action Cell (Delete Button)
        const actionCell = document.createElement('td');
        actionCell.innerHTML = `<button class="btn btn-delete" title="Zeile löschen"><i class="fas fa-trash-alt"></i></button>`;
        tr.appendChild(actionCell);

        return tr;
    };

    // --- EVENT HANDLERS ---
    const handleAddRow = () => {
        const today = new Date().toLocaleDateString('de-DE');
        const newRow = {
            id: Date.now().toString(),
            kunde: 'Neuer Kunde',
            datum: today,
            insgesamt: 'keine',
        };
        categories.forEach(cat => {
            newRow[cat] = 'keine'; // Default to 'keine'
        });
        
        // Insert at the beginning of the array to show new row at top
        tableData.unshift(newRow);
        saveData();
        renderTable();
        
        // Scroll to top and focus on the first editable field
        window.scrollTo(0, 0);
        setTimeout(() => {
            const firstEditableText = document.querySelector('.editable-text');
            if (firstEditableText) {
                firstEditableText.click();
            }
        }, 100);
    };

    const handleExport = () => {
        if (tableData.length === 0) {
            alert("Keine Daten zum Exportieren vorhanden.");
            return;
        }

        const headerMapping = {
            kunde: "Kunde",
            datum: "Datum",
            insgesamt: "Insgesamt",
            planung: "Planung",
            konstruktion: "Konstruktion",
            passgenauigkeit: "Passgenauigkeit",
            farbgestaltung: "Farbgestaltung",
            aesthetik: "Ästhetik",
            zahnstellung: "Zahnstellung",
            funktion: "Funktion/Okklusion",
            artikulation: "Artikulation",
            kontaktpunkt: "Kontaktpunkt",
            approximal: "Approximal/Friktion",
            absprachen: "Absprachen"
        };

        const dataToExport = tableData.map(row => {
            const exportedRow = {};
            for (const key in headerMapping) {
                if (row.hasOwnProperty(key)) {
                    exportedRow[headerMapping[key]] = row[key];
                }
            }
            return exportedRow;
        });

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Feedback Daten");

        // Auto-size columns
        const colWidths = Object.keys(headerMapping).map(key => {
            const header = headerMapping[key];
            const maxLength = Math.max(
                header.length,
                ...dataToExport.map(row => (row[header] ? row[header].toString().length : 0))
            );
            return { wch: maxLength + 2 };
        });
        worksheet["!cols"] = colWidths;

        const fileName = `feedback-export-${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(workbook, fileName);
    };

    const handleTableClick = (e) => {
        const target = e.target;
        const tr = target.closest('tr');
        if (!tr || !tr.dataset.id) return;

        const rowId = tr.dataset.id;
        const rowData = tableData.find(row => row.id === rowId);

        // Edit Customer Name
        if (target.classList.contains('editable-text')) {
            const span = target;
            const currentCustomer = span.textContent;

            const select = document.createElement('select');
            select.className = 'form-select form-select-sm';
            
            // Populate the select with customers
            customerList.forEach(customer => {
                const option = document.createElement('option');
                option.value = customer;
                option.textContent = customer;
                select.appendChild(option);
            });
            
            // Set the current value, even if it's 'Neuer Kunde' which is not in the list
            select.value = currentCustomer;
            if (select.selectedIndex === -1) { // If currentCustomer is not in the list
                const customOption = document.createElement('option');
                customOption.value = currentCustomer;
                customOption.textContent = currentCustomer;
                select.prepend(customOption);
                select.value = currentCustomer;
            }

            span.replaceWith(select);
            select.focus();

            const saveSelection = () => {
                const newValue = select.value;
                rowData.kunde = newValue;
                saveData();
                span.textContent = newValue;
                select.replaceWith(span);
            };

            select.addEventListener('blur', saveSelection);
            select.addEventListener('change', saveSelection); // Also save on change
            select.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                    select.blur();
                }
            });
        }
        
        // Change Overall Status
        const statusBtn = target.closest('.status-buttons button');
        if (statusBtn) {
            const newStatus = statusBtn.dataset.status;
            rowData.insgesamt = newStatus;
            saveData();
            // Visually update buttons in the same row
            tr.querySelectorAll('.status-buttons button').forEach(btn => btn.classList.remove('active'));
            statusBtn.classList.add('active');
        }

        // Change Category Rating (Positive/Negative)
        const ratingBtn = target.closest('.rating-buttons button');
        if (ratingBtn) {
            const category = ratingBtn.dataset.category;
            const value = ratingBtn.dataset.value;

            // If the button is already active, deselect it (set to 'keine'), otherwise set the new value
            rowData[category] = ratingBtn.classList.contains('active') ? 'keine' : value;
            saveData();
            
            // Visually update buttons in the same cell
            const container = ratingBtn.closest('.rating-container');
            container.querySelectorAll('.rating-buttons button').forEach(btn => btn.classList.remove('active'));

            if (rowData[category] !== 'keine') {
                ratingBtn.classList.add('active');
            }
            return; // Prevent other handlers from firing
        }

        // Delete Row
        if (target.closest('.btn-delete')) {
            if (confirm(`Möchten Sie die Zeile für "${rowData.kunde}" wirklich löschen?`)) {
                tableData = tableData.filter(row => row.id !== rowId);
                saveData();
                renderTable();
            }
        }
    };

    // --- INITIALIZATION ---
    // Ensure event listeners are properly attached
    if (addRowBtn) {
        addRowBtn.addEventListener('click', handleAddRow);
    }
    if (exportBtn) {
        exportBtn.addEventListener('click', handleExport);
    }
    if (tableBody) {
        tableBody.addEventListener('click', handleTableClick);
    }

    tableData = loadData();
    renderTable();
});