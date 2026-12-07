import json
import subprocess
import sys
import unittest
from pathlib import Path
from bidi_scope import audit, InputError, MAX_BYTES


def report(text, **kwargs):
    return audit(text.encode('utf-8'), **kwargs)


class ScopeTests(unittest.TestCase):
    def test_plain_arabic(self):
        self.assertEqual(report('مرحباً ABC 123')['finding_count'], 0)

    def test_marks_and_joiners(self):
        self.assertEqual(report('\u061c\u200e\u200f\u200c\u200d')['finding_count'], 0)

    def test_balanced_isolates(self):
        self.assertEqual(report('\u2067مرحبا \u2066ABC\u2069\u2069')['finding_count'], 0)

    def test_balanced_embedding(self):
        self.assertEqual(report('\u202aABC\u202c')['finding_count'], 0)

    def test_forbid_embedding(self):
        self.assertEqual(report('\u202babc\u202c', forbid_embeddings=True)['findings'][0]['rule'], 'legacy-embedding')

    def test_override_even_balanced(self):
        self.assertEqual(report('\u202eabc\u202c')['findings'][0]['rule'], 'directional-override')

    def test_unmatched_pdf(self):
        self.assertEqual(report('\u202c')['findings'][0]['rule'], 'unmatched-pdf')

    def test_unmatched_pdi(self):
        self.assertEqual(report('\u2069')['findings'][0]['rule'], 'unmatched-pdi')

    def test_pdf_cannot_close_isolate(self):
        self.assertEqual([x['rule'] for x in report('\u2067\u202c\u2069')['findings']], ['unmatched-pdf'])

    def test_implicit_close(self):
        self.assertEqual(report('\u2067\u202aABC\u2069')['findings'][0]['rule'], 'implicit-embedding-close')

    def test_paragraph_reset(self):
        self.assertEqual([x['rule'] for x in report('\u2067abc\n\u2069')['findings']], ['unclosed-scope', 'unmatched-pdi'])

    def test_end_of_text(self):
        self.assertEqual(report('🙂\u2068')['findings'][0]['offset'], 1)

    def test_pdi_cannot_close_outer_embedding(self):
        self.assertEqual(report('\u202a\u2069\u202c')['findings'][0]['rule'], 'unmatched-pdi')

    def test_json_escaped_control(self):
        r = report(r'{"a/b~c":["hello \u2067",1,true,null]}', mode='json')
        self.assertEqual(r['findings'][0]['pointer'], '/a~1b~0c/0')
        self.assertEqual(r['findings'][0]['offset'], 6)
        self.assertEqual(r['strings_checked'], 1)

    def test_json_strings_independent(self):
        self.assertEqual(report(r'["\u2067","\u2069"]', mode='json')['finding_count'], 2)

    def test_json_no_value_leak(self):
        self.assertNotIn('secret-test-value', json.dumps(report(r'{"x":"secret-test-value\u2067"}', mode='json')))

    def test_duplicate_key(self):
        with self.assertRaises(InputError):
            report(r'{"a":1,"\u0061":2}', mode='json')

    def test_invalid_json(self):
        with self.assertRaises(InputError):
            report('{', mode='json')

    def test_nonstandard_constant(self):
        with self.assertRaises(InputError):
            report('[NaN]', mode='json')

    def test_bad_utf8(self):
        with self.assertRaises(InputError):
            audit(b'\xff')

    def test_size_limit(self):
        with self.assertRaises(InputError):
            audit(b'x' * (MAX_BYTES+1))

    def test_depth_limit(self):
        with self.assertRaises(InputError):
            report('\u2067' * 126)

    def test_report_cap(self):
        r = report('\u2069'*4, max_findings=1)
        self.assertEqual((r['finding_count'], r['omitted_findings'], len(r['findings'])), (4,3,1))
        self.assertTrue(r['complete'])

    def test_pointer_limit(self):
        with self.assertRaises(InputError):
            report(json.dumps({'x'*513: ['value']}), mode='json')

    def test_invalid_report_cap(self):
        with self.assertRaises(InputError):
            report('x', max_findings=0)

    def test_bom(self):
        self.assertEqual(audit(b'\xef\xbb\xbfhello')['finding_count'], 0)

    def test_json_keys_not_scanned(self):
        self.assertEqual(report(r'{"\u2067":"okay"}', mode='json')['finding_count'], 0)

    def test_cli_exit_codes(self):
        script = Path(__file__).resolve().parents[1] / 'bidi_scope.py'
        for raw, extra, expected in [(b'ok', [], 0), ('\u2069'.encode(), [], 1), (b'{', ['--mode','json'], 2)]:
            with self.subTest(expected=expected):
                proc = subprocess.run([sys.executable, str(script), '-', '--json', *extra], input=raw, capture_output=True, check=False)
                self.assertEqual(proc.returncode, expected)
                self.assertEqual(json.loads(proc.stdout)['complete'], expected != 2)

if __name__ == '__main__':
    unittest.main()
