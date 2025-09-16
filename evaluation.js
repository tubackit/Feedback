document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'feedbackTableData';
    const categoryCtx = document.getElementById('feedbackChart');
    const customerCtx = document.getElementById('customerChart');
    const gaugeCtx = document.getElementById('gaugeChart');
    const gaugePercentageDisplay = document.getElementById('gaugePercentage');
    const noDataMessage = document.getElementById('no-data-message');
    const chartContainers = document.querySelectorAll('.card');
    const monthFilterContainer = document.getElementById('month-filter');

    let categoryChart = null;
    let customerChart = null;
    let gaugeChart = null;
    let allCustomers = [];

    const categories = [
        "insgesamt", "planung", "konstruktion", "passgenauigkeit", "farbgestaltung",
        "aesthetik", "zahnstellung", "funktion", "artikulation",
        "kontaktpunkt", "approximal", "absprachen"
    ];
    // Exclude 'insgesamt' for point calculation per customer
    const pointCategories = categories.slice(1);

    const categoryLabels = {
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

    const loadData = () => {
        const data = localStorage.getItem(STORAGE_KEY);
        // Filter out rows that don't have a valid date for this page
        const parsedData = data ? JSON.parse(data) : [];
        return parsedData.filter(row => row.datum && typeof row.datum === 'string' && row.datum.includes('.'));
    };

    const processDataForGauge = (data) => {
        let positive = 0;
        let negative = 0;

        data.forEach(row => {
            pointCategories.forEach(cat => {
                const value = row[cat];
                if (value === 'positiv') {
                    positive++;
                } else if (value === 'negativ') {
                    negative++;
                }
            });
        });

        const total = positive + negative;
        if (total === 0) {
            return {
                percentage: 0,
                values: [1], // Show a neutral gray bar if no data
                colors: ['rgba(200, 200, 200, 0.7)']
            };
        }

        const percentage = Math.round((positive / total) * 100);
        return {
            percentage: percentage,
            values: [positive, negative],
            colors: ['rgba(25, 135, 84, 0.7)', 'rgba(220, 53, 69, 0.7)']
        };
    };

    const processDataForCategories = (data) => {
        const counts = {};
        categories.forEach(cat => {
            counts[cat] = { positiv: 0, mittel: 0, negativ: 0, keine: 0 };
        });

        data.forEach(row => {
            categories.forEach(cat => {
                const value = row[cat];
                
                if (value === 'positiv') {
                    counts[cat].positiv++;
                } else if (value === 'negativ') {
                    counts[cat].negativ++;
                } else if (value === 'mittel') { // Only for 'insgesamt'
                    counts[cat].mittel++;
                } else if (value === 'keine') {
                    counts[cat].keine++;
                }
            });
        });
        return counts;
    };

    const processDataForCustomers = (data) => {
        const customerCounts = {};

        // Initialize all unique customers with 0 points to ensure they always appear.
        allCustomers.forEach(customer => {
            customerCounts[customer] = { positiv: 0, negativ: 0 };
        });
        
        // Accumulate points from the currently filtered data.
        data.forEach(row => {
            const customer = row.kunde;
            if (customerCounts[customer]) { // Only count for known customers
                pointCategories.forEach(cat => {
                    const value = row[cat];
                    if (value === 'positiv') {
                        customerCounts[customer].positiv++;
                    } else if (value === 'negativ') {
                        customerCounts[customer].negativ++;
                    }
                });
            }
        });

        // The list now contains all customers, with zeros for those without data in the filter.
        return customerCounts;
    };

    const renderGaugeChart = (gaugeData) => {
        if (gaugeChart) {
            gaugeChart.destroy();
        }

        gaugePercentageDisplay.textContent = `${gaugeData.percentage}%`;

        gaugeChart = new Chart(gaugeCtx, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: gaugeData.values,
                    backgroundColor: gaugeData.colors,
                    borderColor: '#ffffff',
                    borderWidth: 2,
                    circumference: 180,
                    rotation: -90,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false
                    }
                }
            }
        });
    };

    const renderCategoryChart = (processedData) => {
        if (categoryChart) {
            categoryChart.destroy();
        }
        const labels = categories.map(cat => categoryLabels[cat]);
        const positiveData = categories.map(cat => processedData[cat].positiv);
        const mediumData = categories.map(cat => processedData[cat].mittel);
        const negativeData = categories.map(cat => processedData[cat].negativ);
        const keineData = categories.map(cat => {
            // Only show value for 'insgesamt' category, which has an explicit 'keine' button
            return cat === 'insgesamt' ? processedData[cat].keine : 0;
        });

        categoryChart = new Chart(categoryCtx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Positiv',
                    data: positiveData,
                    backgroundColor: 'rgba(25, 135, 84, 0.7)',
                    borderColor: 'rgba(25, 135, 84, 1)',
                    borderWidth: 1
                }, {
                    label: 'Mittel',
                    data: mediumData,
                    backgroundColor: 'rgba(255, 193, 7, 0.7)',
                    borderColor: 'rgba(255, 193, 7, 1)',
                    borderWidth: 1
                }, {
                    label: 'Negativ',
                    data: negativeData,
                    backgroundColor: 'rgba(220, 53, 69, 0.7)',
                    borderColor: 'rgba(220, 53, 69, 1)',
                    borderWidth: 1
                }, {
                    label: 'Keine Angabe',
                    data: keineData,
                    backgroundColor: 'rgba(108, 117, 125, 0.7)',
                    borderColor: 'rgba(108, 117, 125, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Positive vs. Negative Auswertung nach Kategorien',
                        font: {
                            size: 18
                        },
                        padding: {
                            bottom: 20
                        }
                    },
                    legend: {
                        position: 'top',
                    },
                     tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += context.parsed.y;
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        stacked: false,
                        ticks: {
                           autoSkip: false
                        },
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        stacked: false,
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        },
                        title: {
                            display: true,
                            text: 'Anzahl der Bewertungen'
                        }
                    }
                },
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
            }
        });
    };

    const renderCustomerChart = (customerData) => {
        if (customerChart) {
            customerChart.destroy();
        }
        const labels = Object.keys(customerData);
        const positiveData = labels.map(customer => customerData[customer].positiv);
        const negativeData = labels.map(customer => customerData[customer].negativ);

        customerChart = new Chart(customerCtx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Positiv',
                    data: positiveData,
                    backgroundColor: 'rgba(25, 135, 84, 0.7)',
                    borderColor: 'rgba(25, 135, 84, 1)',
                    borderWidth: 1
                }, {
                    label: 'Negativ',
                    data: negativeData,
                    backgroundColor: 'rgba(220, 53, 69, 0.7)',
                    borderColor: 'rgba(220, 53, 69, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Positive vs. Negative Punkte pro Kunde',
                        font: { size: 18 },
                        padding: { bottom: 20 }
                    },
                    legend: { position: 'top' },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) { label += ': '; }
                                if (context.parsed.y !== null) {
                                    label += context.parsed.y;
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        stacked: false,
                        ticks: { autoSkip: false },
                        grid: { display: false }
                    },
                    y: {
                        stacked: false,
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        },
                        title: {
                            display: true,
                            text: 'Anzahl der Punkte'
                        }
                    }
                },
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
            }
        });
    };

    const updateCharts = (data) => {
        const gaugeData = processDataForGauge(data);
        renderGaugeChart(gaugeData);
        
        const categoryCounts = processDataForCategories(data);
        renderCategoryChart(categoryCounts);

        const customerCounts = processDataForCustomers(data);
        renderCustomerChart(customerCounts);
    };

    const tableData = loadData();
    allCustomers = [...new Set(tableData.map(row => row.kunde))].sort();

    if (tableData.length === 0) {
        chartContainers.forEach(c => c.style.display = 'none');
        noDataMessage.style.display = 'block';
    } else {
        // Initial render with all data
        updateCharts(tableData);

        // Add event listener for filter buttons
        monthFilterContainer.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const month = button.dataset.month;
            const allYearButton = monthFilterContainer.querySelector('[data-month="all"]');
            const monthButtons = monthFilterContainer.querySelectorAll('[data-month]:not([data-month="all"])');

            if (month === 'all') {
                // If "Gesamtjahr" is clicked and it's not already active
                if (!allYearButton.classList.contains('active')) {
                    allYearButton.classList.add('active', 'btn-primary');
                    allYearButton.classList.remove('btn-outline-secondary');
                    
                    // Deactivate all month buttons
                    monthButtons.forEach(btn => {
                        btn.classList.remove('active', 'btn-primary');
                        if (!btn.classList.contains('btn-outline-secondary')) {
                            btn.classList.add('btn-outline-secondary');
                        }
                    });
                }
            } else {
                // If a month button is clicked
                // Deactivate "Gesamtjahr"
                allYearButton.classList.remove('active', 'btn-primary');
                if (!allYearButton.classList.contains('btn-outline-secondary')) {
                    allYearButton.classList.add('btn-outline-secondary');
                }

                // Toggle the clicked month button's state
                button.classList.toggle('active');
                button.classList.toggle('btn-primary');
                button.classList.toggle('btn-outline-secondary');
            }
            
            // Collect active months
            const activeMonthButtons = monthFilterContainer.querySelectorAll('[data-month]:not([data-month="all"]).active');

            let filteredData;

            if (allYearButton.classList.contains('active')) {
                filteredData = tableData;
            } else if (activeMonthButtons.length > 0) {
                const selectedMonths = Array.from(activeMonthButtons).map(btn => parseInt(btn.dataset.month, 10));
                filteredData = tableData.filter(row => {
                    const rowMonth = parseInt(row.datum.split('.')[1], 10);
                    return selectedMonths.includes(rowMonth);
                });
            } else {
                // If no months are selected, re-activate "Gesamtjahr"
                allYearButton.classList.add('active', 'btn-primary');
                allYearButton.classList.remove('btn-outline-secondary');
                filteredData = tableData;
            }

            updateCharts(filteredData);
        });
    }
});