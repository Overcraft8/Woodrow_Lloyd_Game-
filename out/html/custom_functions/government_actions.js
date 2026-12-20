


window.Budget = function(budget) {

    Q = window.dendryUI.dendryEngine.state.qualities;

    var total_expense = 0;
    var total_revenue = 0;

    var crown_expense = budget.expenses || {};
    var crown_revenue = budget.revenue || {};

    function format_name(name) {
    return Q.full_cc_names?.[name] //||
        //name.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
    }

    function generate_rows(obj, type) {
        var html = '';

        Object.entries(obj).forEach(([name, value]) => {

            if (value !== null && typeof value === 'object') {

                var subtotal = Object.values(value).reduce(
                    (sum, amount) => sum + Number(amount || 0), 0
                );

                if (type === 'revenue') total_revenue += subtotal;
                else total_expense += subtotal;

                html += `
                    <tr>
                        <td colspan="2">
                            <strong>${format_name(name)}</strong>
                            <small>${subtotal}</small>
                        </td>
                    </tr>`;

                Object.entries(value).forEach(([subname, amount]) => {
                    html += `
                        <tr>
                            <td><small>${format_name(subname)}</small></td>
                            <td>${amount}</td>
                        </tr>`;
                });

            } else {

                if (type === 'revenue') total_revenue += Number(value || 0);
                else total_expense += Number(value || 0);

                html += `
                    <tr>
                        <td>${format_name(name)}</td>
                        <td>${value}</td>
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
        <table>
            <thead>
                <tr>
                    <th colspan="2">Revenue</th>
                    <th colspan="2">Expenses</th>
                </tr>
                <tr>
                    <th>Source</th>
                    <th>Amount</th>
                    <th>Purpose</th>
                    <th>Amount</th>
                </tr>
            </thead>

            <tbody>
                ${table_rows}

                <tr>
                    <td><strong>Total Revenue</strong></td>
                    <td>${total_revenue}</td>
                    <td><strong>Total Expenses</strong></td>
                    <td>${total_expense}</td>
                </tr>
            </tbody>
        </table>

        <div>
            <strong>Annual Return</strong>
            <span>${profit}</span>
        </div>
    `;
};


