


function get_sum(obj) {
    if (typeof obj === 'object') {
        return Object.values(obj).reduce(
            (sum, value) => sum + get_sum(value), 0
        );
    }

    return Number(obj);
}


window.calculate_budget = function() {

    var Q = window.dendryUI.dendryEngine.state.qualities;

    var budget = Q.gov_budget;

    var revenue = budget.revenue;
    var expenditure = budget.expenditure;

    var total_revenue = get_sum(revenue);
    var total_expense = get_sum(expenditure);

    Q.total_revenue = total_revenue; 
    Q.total_expenditure = total_expense;

    var profit = Math.round(
        (budget.profit ?? budget.Profit ?? (total_revenue - total_expense)) * 10
    ) / 10;

    Q.total_revenue = total_revenue;
    Q.total_expense = total_expense;

    return {
        revenue,
        expenditure,
        total_revenue,
        total_expense,
        profit
    };
}


function render_budget(data) {

    var Q = window.dendryUI.dendryEngine.state.qualities;

    function format_name(name) {
        return Q.short_cc_names[name] ||
            name.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
    }

    function generate_rows(obj, type, depth = 0) {

        var html = '';
        var category_color = type === 'revenue' ? '#25834a' : '#c0392b';

        Object.entries(obj).forEach(([name, value]) => {

            if (typeof value === 'object') {

                var subtotal = get_sum(value);
                if (subtotal === 0) return;

                html += `
                    <tr>
                        <td colspan="2" style="padding:0;">
                            <details>
                                <summary style="
                                    cursor:pointer;
                                    padding:8px 6px 8px ${6 + depth * 12}px;
                                    color:${category_color};
                                    border-bottom:1px solid rgba(128,128,128,0.2);
                                ">
                                    <strong>${format_name(name)}</strong>
                                    <strong style="float:right;">${subtotal}</strong>
                                </summary>
                                <div style="padding-left:${12 + depth * 12}px;">
                                    <table style="width:100%; table-layout:fixed;" class="budget_table">
                                        <tbody>
                                            ${generate_rows(value, type, depth + 1)}
                                        </tbody>
                                    </table>
                                </div>
                            </details>
                        </td>
                    </tr>
                `;

            } else {

                if (value === 0) return;

                html += `
                    <tr style="font-size:0.85em;">
                        <td style="
                            padding:6px 6px 6px ${12 + depth * 12}px;
                            color:${category_color};">
                            <strong>${format_name(name)}</strong>
                        </td>
                        <td style="
                            text-align:right;
                            padding:6px;
                            color:${category_color};">
                            <strong>${value}</strong>
                        </td>
                    </tr>
                `;
            }
        });

        return html;
    }

    var revenue_rows = generate_rows(data.revenue, 'revenue');
    var expense_rows = generate_rows(data.expenditure, 'expense');


    Q.final_budget_display = `
        <div style="display:flex;flex-direction:row;border:2px inset black;padding:8px;">

            <div><svg id="financial_history" style="width: 200px; height: 200px;"></svg></div>
            
            <div style="margin-top:20px;">
                <table style="width:100%; border-top:2px solid; table-layout:fixed;">
                    <tbody>
                        <tr>
                            <td><strong>Total Revenue</strong></td>
                            <td style="text-align:right;"><strong>${data.total_revenue}</strong></td>
                        </tr>
                        <tr>
                            <td><strong>Total Expenses</strong></td>
                            <td style="text-align:right;"><strong>${data.total_expense}</strong></td>
                        </tr>
                        <tr>
                            <td style="border-top:dotted;"><strong>Annual Return</strong></td>
                            <td style="text-align:right;border-top:dotted;"><strong>${data.profit}</strong></td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </div>`


    // The main thing
    return `
        <div style="display:flex; gap:15px; width:100%; flex-wrap:wrap; border-bottom: 1px solid black">
            <div style="flex:1; min-width:220px;">
                <h3>Revenue</h3>
                <table style="width:100%; table-layout:fixed;" class="budget_table">
                    <thead>
                        <tr>
                            <th style="text-align:left;">Source</th>
                            <th style="text-align:right;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>${revenue_rows}</tbody>
                </table>
            </div>

            <div style="flex:1; min-width:220px;">
                <h3>Expenses</h3>
                <table style="width:100%; table-layout:fixed;" class="budget_table">
                    <thead>
                        <tr>
                            <th style="text-align:left;">Purpose</th>
                            <th style="text-align:right;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>${expense_rows}</tbody>
                </table>
            </div>
        </div>
    `;
}


Budget = function() {
    return render_budget(window.calculate_budget());
};