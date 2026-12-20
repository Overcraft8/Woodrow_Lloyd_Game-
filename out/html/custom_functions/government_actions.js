



window.Budget = function(budget) {

    Q = window.dendryUI.dendryEngine.state.qualities;

    var total_expense = 0;
    var total_revenue = 0;

    var crown_expense = budget.expenses || {};
    var crown_revenue = budget.revenue || {};

    function format_name(name) {
        return Q.short_cc_names?.[name] ||
            name.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
    }

    function generate_rows(obj, type) {
        var html = '';

        var category_color = type === 'revenue' ? '#25834a' : '#c0392b';

        Object.entries(obj).forEach(([name, value]) => {

            if (value !== null && typeof value === 'object') {

                var subtotal = Object.values(value).reduce(
                    (sum, amount) => sum + Number(amount || 0), 0
                );

                if (type === 'revenue') total_revenue += subtotal;
                else total_expense += subtotal;

                html += `
                    <tr>
                        <td style="color:${category_color};">
                            <strong>${format_name(name)}</strong>
                        </td>
                        <td style="text-align:right; color:${category_color};">
                            <strong>${subtotal}</strong>
                        </td>
                    </tr>`;

                // Individual items: default text colour
                Object.entries(value).forEach(([subname, amount]) => {
                    html += `
                        <tr style="font-size:0.8em;">
                            <td style="padding-left:15px;">
                                ${format_name(subname)}
                            </td>
                            <td style="text-align:right;">
                                ${amount}
                            </td>
                        </tr>`;
                });

            } else {

                if (type === 'revenue') total_revenue += Number(value || 0);
                else total_expense += Number(value || 0);

                // Standalone revenue and expense items
                html += `
                    <tr>
                        <td style="color:${category_color};">
                            ${format_name(name)}
                        </td>
                        <td style="text-align:right; color:${category_color};">
                            ${value}
                        </td>
                    </tr>`;
            }
        });

        return html;
    }

    var revenue_rows = generate_rows(crown_revenue, 'revenue');
    var expense_rows = generate_rows(crown_expense, 'expense');

    var profit = budget.profit ?? (total_revenue - total_expense);

    var rev = revenue_rows.match(/<tr[\s\S]*?<\/tr>/g) || [];
    var exp = expense_rows.match(/<tr[\s\S]*?<\/tr>/g) || [];

    var rows = Math.max(rev.length, exp.length);
    var table_rows = '';

    for (var i = 0; i < rows; i++) {
        table_rows += `
            <tr>
                ${rev[i]
                    ? rev[i].replace(/^<tr[^>]*>/, '').replace(/<\/tr>$/, '')
                    : '<td colspan="2"></td>'}
                ${exp[i]
                    ? exp[i].replace(/^<tr[^>]*>/, '').replace(/<\/tr>$/, '')
                    : '<td colspan="2"></td>'}
            </tr>`;
    }

    return `
        <div style="display:flex; gap:15px; width:100%; flex-wrap:wrap;">

            <div style="flex:1; min-width:220px;">
                <h3>Revenue</h3>
                <table style="width:100%; table-layout:fixed;" class="budget_table">
                    <thead>
                        <tr>
                            <th style="text-align:left;">Source</th>
                            <th style="text-align:right;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${revenue_rows}
                    </tbody>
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
                    <tbody>
                        ${expense_rows}
                    </tbody>
                </table>
            </div>

        </div>

        <div style="margin-top:20px;">
            <table style="width:100%; border-top:2px solid; table-layout:fixed;">
                <tbody>
                    <tr>
                        <td><strong>Total Revenue</strong></td>
                        <td style="text-align:right;"><strong>${total_revenue}</strong></td>
                    </tr>
                    <tr>
                        <td><strong>Total Expenses</strong></td>
                        <td style="text-align:right;"><strong>${total_expense}</strong></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div style="margin-top:12px; padding-top:8px; border-top:1px solid;">
            <strong>Annual Return</strong>
            <span style="float:right;"><strong>${profit}</strong></span>
        </div>
    `;
};
