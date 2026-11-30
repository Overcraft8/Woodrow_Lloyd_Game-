//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                  TAXES AND REVENUE CALCULATIONS

// window.calculate_corporate_tax = function() {
//     var Q = window.dendryUI?.dendryEngine?.state?.qualities; 
//     
// };

/////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////
//                          Economic simulation                                                //
/////////////////////////////////////////////////////////////////////////////////////////////////


// Basic information for each building/project type
// [ Name of item (factory, infrastructure, etc.) ] : [jobs, standard_economic_output, standard_budget_influx, photo]
// DEFUNCT
window.economy_presets = {
    'Manufacturing' : {
        'Car Manufacturing Plant' : [0.2, 0.4, 2, 'robin_hood_mill.jpg']
    },
    'Mining' : {
        'Potash Mine' : [0.4, 0.5, 3, 'coal_mining.jpg']
    },
    'Agriculture' : {
        'Family Farm' : [0.1, 0.5, 2, 'sask_farming.jpg'],
        'Grain Elevator' : [0.1, 0.5, 2, 'grain_elevator.jpg']
    },
    'Finance' : {
        'Bank' : [0.1, 0.5, 2, 'bank.png'], 
        'Credit Union' : [0.1, 0.5, 2, 'credit_union.jpg']
    }
};

window.economy_images = {
    'Manufacturing' : 'robin_hood_mill.jpg',
    'Coal Mining' : 'coal_mining.jpg', 
    'Farming' : 'sask_farming.jpg', 
    'Agricultural Marketing' : 'grain_elevator.jpg',
    'Finance' : 'bank.png',
    'Government' : 'Saskatchewan_Legislature.jpg', 
    'Foresty' : 'placeholder',
    'electricity' : 'powerhouse.jpg',
    'telecoms' : 'telecom_lines.jpg', 
    'transport' : 'regina_trolleybus.jpg'
};






//------------------------------------------------------------//
//                      REGIONAL INFO                         //
//------------------------------------------------------------//

// This is for displaying regional information
window.region_info_display = function(region_id) {

    var Q = window.dendryUI?.dendryEngine?.state?.qualities;

    if (!Q.district_economy[region_id]) {
        console.log("This doesn't exist")
        return;
    }

    //------------------------------------------------------
    //                   Region Name                      //
    //------------------------------------------------------

    var region = Q.region_names[region_id]; 
    Q.region_name = region;

    window.updateBar('bottom');

    //------------------------------------------------------
    //                   Demographics                     //
    //------------------------------------------------------

    var strengths = [];
    var class_info = [];
    var tooltip = [];

    for (var c of Q.classes) {

        var region_class = region_id + '_' + c;

        if (Q[region_class] && Q[region_class] > 0) {
            for (var class_collect of Q.class_info) {
                if (class_collect[0] == c) {
                    class_info.push(class_collect[2]);
                    tooltip.push(class_collect[1])
                }
            }

            strengths.push(Q[region_class]);
        }
    };
    
    Q.region_demography = window.customgeneratemultibar(
        strengths, 
        "#333333", 
        class_info, 
        'return_html', 
        tooltip
    );

    //---------------------------------------------------------
    //                   Economy                             //
    //---------------------------------------------------------

    var districtData = Q.district_economy[region_id];
    var economy_sectors = districtData ? districtData.economy : null;

    var containerHtml = '<div id="region_economy" style="display: flex; flex-wrap: wrap; gap: 0.5em; justify-content: center; margin: 0.5em;">';

    if (economy_sectors) {
        for (const [sectorName, sectorData] of Object.entries(economy_sectors)) {
            console.log(`Sector: ${sectorName}`);
            
            if (Array.isArray(sectorData)) {
                var ownership = sectorData[0]; // [private, cooperative, state] ratios
                var contribution = sectorData[1]; // economic contribution value

                var privateShare = Math.round(ownership[0] * 100);
                var coopShare = Math.round(ownership[1] * 100);
                var stateShare = Math.round(ownership[2] * 100);

                // Calculate cumulative percentage stops
                var stop1 = privateShare;
                var stop2 = privateShare + coopShare;
                var tooltipText = `Private (Blue): ${privateShare}%\nCo-op (Yellow): ${coopShare}%\nState (Orange): ${stateShare}%`;

                var imageName = window.economy_images && window.economy_images[sectorName] ? window.economy_images[sectorName] : 'default.png';

                containerHtml += `
                    <div class="project_container" style="
                        position: relative; 
                        display: flex; 
                        flex-direction: column; 
                        align-items: center; 
                        justify-content: center; 
                        text-align: center; 
                        background-image: url('img/${imageName}'); 
                        background-size: cover; 
                        background-position: center;
                        padding: 16px;
                        min-width: 80px;
                        color: #ffffff;
                        text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.9);
                        border: 2px ridge #9c8c64;
                        border-radius: 4px;
                    ">
                        <div style="background-color: rgba(0, 0, 0, 0.6); padding: 6px 10px; border-radius: 3px; width: 100%; display: flex; flex-direction: column; align-items: center;">
                            <span style="font-size: 14px; font-weight: bold; display: block; color: #f1c40f;">${sectorName}</span>
                            <span style="font-size: 13px; display: block;">Contribution: ${contribution}</span>
                            <figure class="pie_chart" data-tooltip="${tooltipText}" style="
                                background: conic-gradient(
                                    rgba(90, 90, 209, 0.9) 0% ${stop1}%, 
                                    rgba(218, 222, 103, 0.9) ${stop1}% ${stop2}%, 
                                    rgba(222, 157, 103, 0.9) ${stop2}% 100%
                                );">
                            </figure>
                        </div>
                    </div>
                `;
            }
        }
    }

containerHtml += '</div>';

Q.region_economy = containerHtml;
Q.current_region_id = region_id;

    window.updateBar('bottom');
    console.log("eco-sim");
};

window.election_results_display = function(region_id, path) {

    var Q = window.dendryUI?.dendryEngine?.state?.qualities;
    if (!Q) return document.createElement('div');

    document.getElementById('region-info-label')?.remove();

    var div = document.createElement('div');
    div.id = 'region-info-label';

    // --------------------------------
    // name
    // --------------------------------

    var heading = document.createElement('div');
    heading.className = 'election-results-heading';
    heading.textContent =
        Q.district_proper_names?.[region_id] || region_id;

    div.appendChild(heading);

    // --------------------------------
    // get district result
    // --------------------------------

    var district = (Q.district_results_legislative || []).find(
        function(item) {
            return item.name === region_id;
        }
    );

    if (!district) {
        for (var region of Q.district_results_legislative || []) {
            district = (region.constituencies || []).find(
                function(item) {
                    return item.name === region_id;
                }
            );

            if (district) break;
        }
    }

    if (district) {

        var results = district.results || {};
        var totalSeats = Number(district.seats) || 0;

        // --------------------------------
        // table
        // --------------------------------

        var table = document.createElement('table');
        table.className = 'district-results-table';

        var thead = document.createElement('thead');
        var headerRow = document.createElement('tr');

        ['Party', 'Seats', 'Result'].forEach(function(label) {
            var th = document.createElement('th');
            th.textContent = label;
            headerRow.appendChild(th);
        });

        thead.appendChild(headerRow);
        table.appendChild(thead);

        var tbody = document.createElement('tbody');

        // Sort parties by seats won.
        var parties = (Q.parties || []).map(function(party) {
            return {
                id: party,
                name: (Q.party_names && Q.party_names[party]) ||
                      Q[party + '_name'] ||
                      party,
                seats: Number(results[party]) || 0
            };
        });

        parties.sort(function(a, b) {
            return b.seats - a.seats;
        });

        parties.forEach(function(party) {

            var row = document.createElement('tr');

            if (party.seats > 0) {
                row.classList.add('district-party-elected');
            }

            var nameCell = document.createElement('td');
            nameCell.textContent = party.name;

            var seatsCell = document.createElement('td');
            seatsCell.textContent = party.seats;

            var resultCell = document.createElement('td');
            resultCell.textContent = party.seats > 0
                ? (totalSeats === 1 ? 'Winner' : 'Elected')
                : '—';

            row.appendChild(nameCell);
            row.appendChild(seatsCell);
            row.appendChild(resultCell);

            tbody.appendChild(row);
        });

        table.appendChild(tbody);
        div.appendChild(table);

        // --------------------------------
        // seat summary
        // --------------------------------

        var summary = document.createElement('div');
        summary.className = 'district-results-summary';
        summary.textContent =
            totalSeats + (totalSeats === 1 ? ' seat' : ' seats');

        div.appendChild(summary);

    } else {
        var empty = document.createElement('div');
        empty.textContent = 'Results unavailable';
        div.appendChild(empty);
    }

    // --------------------------------
    // position
    // --------------------------------

    var rect = path.getBoundingClientRect();

    div.style.position = 'absolute';
    div.style.left =
        (rect.left + rect.width / 2 + window.scrollX) + 'px';
    div.style.top =
        (rect.top - 30 + window.scrollY) + 'px';
    div.style.transform = 'translateX(-50%)';
    div.style.pointerEvents = 'none';
    div.style.zIndex = '1000';

    div.classList.add('election_results_display');

    return div;
};


document.addEventListener('click', function(event) {
    var label = document.getElementById('region-info-label');

    if (!label) return;

    if (event.target.tagName.toLowerCase() === 'path') return;

    label.remove();
});




window.crown_corps_profit = function(corporation) { 
    var Q = window.dendryUI?.dendryEngine?.state?.qualities;

    var total_revenue = 0; 
    var total_expense = 0; 

    Object.values(corporation.revenue).forEach(revenue => {
        total_revenue += revenue;  
    });

    Object.values(corporation.expenses).forEach(expense => {
        total_expense += expense;  
    });

    var balance = total_revenue - total_expense; 

    var color = "#cccccc";
    
    if (balance <= -10) {
        color = "#ff4d4d";
    } else if (balance <= -5) {
        color = "#ff8080";
    } else if (balance < 0) {
        color = "#ffb3b3";
    } else if (balance === 0) {
        color = "#cccccc";
    } else if (balance <= 3) {
        color = "#b3ffb3";
    } else if (balance <= 8) {
        color = "#66ff66";
    } else {
        color = "#19d119";
    }

    var displayString = balance > 0 ? `+${balance}` : `${balance}`;
    
    return `<span style="color: ${color}; font-weight: bold;">${displayString}</span>`;

};





console.log("got to end of eco simulation");