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
    'forestry' : 'placeholder',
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

    document.getElementById('region-info-label')?.remove();
    document.getElementById(region_id)?.classList.add('active');
    if (Q.old_district != null) {
        document.getElementById(Q.old_district)?.classList.remove('active');
    }
    Q.old_district = region_id;

    var districts = Q.district_results_legislative || [];

    var district = districts.find(
        item => item.name === region_id
    );

    if (!district) {
        for (var region of districts) {
            district = (region.constituencies || []).find(
                item => item.name === region_id
            );

            if (district) break;
        }
    }

    var name = Q.district_proper_names?.[region_id] || region_id;
    var results = district?.results || {};
    var votes = district?.votes || {};
    var seats = Number(district?.seats) || 0;

    var totalVotes = 0;

    (Q.parties || []).forEach(function(party) {
        totalVotes += Number(votes[party]) || 0;
    });

    var pie = [];
    var stop = 0;

    (Q.parties || []).forEach(function(party) {

        var partyVotes = Number(votes[party]) || 0;
        var percentage = totalVotes ? partyVotes / totalVotes * 100 : 0;

        if (percentage > 0) {
            pie.push(
                `${Q.party_colours?.[party] || '#999'} ${stop}% ${stop + percentage}%`
            );

            stop += percentage;
        }
    });

    // Get the position of the clicked region.
    var rect = path.getBoundingClientRect();

    // Position the display just to the right of the region.
    var displayLeft = rect.right + 12;
    var displayTop = rect.top + rect.height / 2;

    var html = `
        <div id="region-info-label" class="election_results_display"
             style="position:fixed;
                    left:${displayLeft}px;
                    top:${displayTop}px;
                    transform:translateY(-50%);
                    pointer-events:none;
                    z-index:1000;
                    max-width:320px;">

            <div class="election-results-heading">${name}</div>
    `;

    if (district) {

        html += `
            <figure class="pie_chart"
                style="width:120px;
                       height:120px;
                       border-radius:50%;
                       background:conic-gradient(${pie.length ? pie.join(', ') : '#ccc 0% 100%'});
                       pointer-events:auto;
                       position:relative;">
            </figure>

            <table class="district-results-table">
                <thead>
                    <tr>
                        <th>Party</th>
                        <th>Seats</th>
                        <th>Vote %</th>
                        <th>Result</th>
                    </tr>
                </thead>
                <tbody>
        `;

        (Q.parties || []).forEach(function(party) {

            var partySeats = Number(results[party]) || 0;
            var partyVotes = Number(votes[party]) || 0;

            var percentage = totalVotes
                ? (partyVotes / totalVotes * 100).toFixed(1) + '%'
                : '—';

            var partyName = Q.party_names?.[party] || party;

            html += `
                <tr${partySeats > 0 ? ' class="district-party-elected"' : ''}>
                    <td>${partyName}</td>
                    <td>${partySeats}</td>
                    <td>${percentage}</td>
                    <td>${partySeats > 0 ? (seats === 1 ? 'Winner' : 'Elected') : '—'}</td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>

            <div class="district-results-summary">
                ${seats} ${seats === 1 ? 'seat' : 'seats'}
            </div>
        `;

    } else {
        html += `<div>Results unavailable</div>`;
    }

    html += `</div>`;

    return html;
};

document.addEventListener('click', function(event) {
    if (!event.target.closest('.district')) {
        document.getElementById('region-info-label')?.remove();
        document.querySelectorAll('.district.active').forEach(function(el) {
            el.classList.remove('active');
        });
    }
});




window.election_map_colors = function() {
    var Q = window.dendryUI?.dendryEngine?.state?.qualities;
    if (!Q) return;
    
    const margin_colours = {
        ccf:  ['#D29C28', '#B88720', '#956A16'],
        pcps: ['#0055A5', '#004080', '#002B59'],
        scps: ['#49BE39', '#329126', '#21651A'],
        lps:  ['#BE0028', '#990020', '#700018']
    };

    for (var d of Q.district_results_legislative || []) {
        var el = document.getElementById(d.name);
        if (!el) continue;

        var colors = margin_colours[d.winner];
        if (!colors) continue;

        var votes = Object.values(d.votes).sort((a, b) => b - a);
        var margin = (votes[0] || 0) - (votes[1] || 0);

        var index = margin < 5 ? 0 : margin < 15 ? 1 : 2;

        el.style.fill = colors[index];
    }
};


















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