export const simplifyDebts = (expenses, members) => {
  // Map userId -> { name, email } for readable API responses
  const userMap = {};
  for (const m of members) {
    userMap[m._id.toString()] = { _id: m._id, name: m.name, email: m.email };
  }

  // 1. Compute net balance (paid - owed) per user
  const netBalance = {};
  for (const exp of expenses) {
    const payerId = exp.paidBy._id ? exp.paidBy._id.toString() : exp.paidBy.toString();
    const splitCount = exp.splitBetween.length;
    if (splitCount === 0) continue;

    const share = exp.amount / splitCount;
    netBalance[payerId] = (netBalance[payerId] || 0) + exp.amount;

    for (const member of exp.splitBetween) {
      const mId = member._id ? member._id.toString() : member.toString();
      netBalance[mId] = (netBalance[mId] || 0) - share;
    }
  }

  // 2. Partition into debtors (negative balance) and creditors (positive balance)
  const debtors = [];
  const creditors = [];

  for (const [userId, rawBalance] of Object.entries(netBalance)) {
    const balance = Math.round(rawBalance * 100) / 100;
    if (balance < -0.01) debtors.push({ userId, amount: -balance });
    else if (balance > 0.01) creditors.push({ userId, amount: balance });
  }

  // 3. Greedy matching: largest debtor pays largest creditor
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const payAmount = Math.min(debtors[i].amount, creditors[j].amount);
    const roundedPay = Math.round(payAmount * 100) / 100;

    if (roundedPay > 0) {
      settlements.push({
        from: userMap[debtors[i].userId] || { _id: debtors[i].userId, name: "Unknown" },
        to: userMap[creditors[j].userId] || { _id: creditors[j].userId, name: "Unknown" },
        amount: roundedPay,
      });
    }

    debtors[i].amount -= payAmount;
    creditors[j].amount -= payAmount;

    if (debtors[i].amount < 0.01) i++;
    if (creditors[j].amount < 0.01) j++;
  }

  return settlements;
};