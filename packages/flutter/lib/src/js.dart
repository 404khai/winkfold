/// Number formatting helpers matching JavaScript's `String(number)`,
/// `Math.round` and `+(number).toFixed(digits)` behaviour.
String jsNum(num n) {
  if (n is int) return n.toString();
  final d = n.toDouble();
  if (d.isNaN) return 'NaN';
  if (d.isInfinite) return d > 0 ? 'Infinity' : '-Infinity';
  if (d == 0) return '0';
  if (d == d.truncateToDouble() && d.abs() < 1e21) return d.toInt().toString();
  return d.toString();
}

int jsRound(num x) => (x.toDouble() + 0.5).floor();

String jsFixedNum(num n, int digits) => jsNum(double.parse(n.toStringAsFixed(digits)));

/// JavaScript's `Number(value)` for the option values the engine accepts.
double jsNumber(Object? value) {
  if (value == null) return 0;
  if (value is num) return value.toDouble();
  if (value is bool) return value ? 1 : 0;
  if (value is String) {
    final t = value.trim();
    if (t.isEmpty) return 0;
    final lower = t.toLowerCase();
    if (lower == 'infinity' || lower == '+infinity') return double.infinity;
    if (lower == '-infinity') return double.negativeInfinity;
    final parsed = double.tryParse(t);
    if (parsed != null) return parsed;
    if (lower.startsWith('0x') || lower.startsWith('-0x')) {
      final hex = int.tryParse(lower.replaceFirst('0x', ''));
      if (hex != null) return (lower.startsWith('-') ? -hex : hex).toDouble();
    }
    return double.nan;
  }
  return double.nan;
}
