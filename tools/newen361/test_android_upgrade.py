import unittest
from check_android_upgrade import certificate_digests, compare, assert_persistent_signer, compare_release, MIGRATION_OLD, MIGRATION_NEW

class SignerTests(unittest.TestCase):
    def test_formats(self):
        a = "ab"*32
        b = "cd"*32
        self.assertEqual(certificate_digests("Signer #1 certificate SHA-256 digest: "+a), (a,))
        self.assertEqual(certificate_digests("Signer (minSdkVersion=24, maxSdkVersion=32) certificate SHA-256 digest: "+a), (a,))
        self.assertEqual(certificate_digests("Signer #1 certificate SHA-256 digest: "+a+"\nSigner (minSdkVersion=24, maxSdkVersion=32) certificate SHA-256 digest: "+a), (a,))
        self.assertEqual(certificate_digests("Signer #1 certificate SHA-256 digest: "+a+"\nSigner #2 certificate SHA-256 digest: "+b), (a,b))
        self.assertEqual(certificate_digests("Signer #1 certificate SHA-256 digest: "+":".join(["AB"]*32)), (a,))
    def test_sdk37_real_output(self):
        # Captured from run 46624786119, attempt 2.
        output = """Verifies
Verified using v1 scheme (JAR signing): false
Verified using v2 scheme (APK Signature Scheme v2): true
Number of signers: 1
V2 Signer: certificate DN: C=US, O=Android, CN=Android Debug
V2 Signer: certificate SHA-256 digest: 8d82a31c88a2705580b518bf8fdd53ce191fd078e3ee4a994303ca98e9099a5f
V2 Signer: public key SHA-256 digest: 27f536e2b0561e58b41fca9e037c91dd1e44d67d409748fae96da67bd0330efd
"""
        self.assertEqual(certificate_digests(output), ("8d82a31c88a2705580b518bf8fdd53ce191fd078e3ee4a994303ca98e9099a5f",))
        a, b = "ab"*32, "cd"*32
        self.assertEqual(certificate_digests("V2 Signer #1: certificate SHA-256 digest: "+a+"\nV3.1 Signer: certificate SHA-256 digest: "+b), (a,b))
        with self.assertRaises(ValueError):
            certificate_digests("V2 Signer: public key SHA-256 digest: "+a)
    def test_reject(self):
        for s in ("", "Source Stamp Signer certificate SHA-256 digest: "+"ab"*32, "Signer #1 public key SHA-256 digest: "+"ab"*32, "Signer #1 certificate SHA-256 digest: ab"):
            with self.assertRaises(ValueError):
                certificate_digests(s)
    def test_persistent_signer(self):
        a, b = "ab"*32, "cd"*32
        assert_persistent_signer(("game",2,"2",(a,)), a)
        with self.assertRaises(SystemExit):
            assert_persistent_signer(("game",2,"2",(b,)), a)
    def test_one_time_migration(self):
        self.assertTrue(compare_release("v317.18.72","v317.18.68", MIGRATION_OLD, MIGRATION_NEW))
        later = (MIGRATION_NEW[0],317018073,"317.18.73",MIGRATION_NEW[3])
        self.assertFalse(compare_release("v317.18.73","v317.18.72",MIGRATION_NEW,later))
        for tag, prev, old, new in [
            ("v317.18.73","v317.18.68",MIGRATION_OLD,later),
            ("v317.18.72","v317.18.62",MIGRATION_OLD,MIGRATION_NEW),
            ("v317.18.72","v317.18.68",MIGRATION_OLD,(*MIGRATION_NEW[:3],("ff"*32,))),
            ("v317.18.72","v317.18.68",MIGRATION_OLD,("other",*MIGRATION_NEW[1:])),
            ("v317.18.72","v317.18.68",MIGRATION_OLD,(MIGRATION_NEW[0],317018067,*MIGRATION_NEW[2:])),
        ]:
            with self.assertRaises(SystemExit):
                compare_release(tag,prev,old,new)
    def test_compare(self):
        old = ("game",1,"1",("ab"*32,))
        compare(old,("game",2,"2",("ab"*32,)))
        for new in (("game",2,"2",("cd"*32,)),("other",2,"2",("ab"*32,)),("game",1,"2",("ab"*32,))):
            with self.assertRaises(SystemExit):
                compare(old,new)

if __name__ == "__main__":
    unittest.main()
