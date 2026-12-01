import unittest
from check_android_upgrade import certificate_digests, compare

class SignerTests(unittest.TestCase):
    def test_formats(self):
        a = "ab"*32
        b = "cd"*32
        self.assertEqual(certificate_digests("Signer #1 certificate SHA-256 digest: "+a), (a,))
        self.assertEqual(certificate_digests("Signer (minSdkVersion=24, maxSdkVersion=32) certificate SHA-256 digest: "+a), (a,))
        self.assertEqual(certificate_digests("Signer #1 certificate SHA-256 digest: "+a+"\nSigner (minSdkVersion=24, maxSdkVersion=32) certificate SHA-256 digest: "+a), (a,))
        self.assertEqual(certificate_digests("Signer #1 certificate SHA-256 digest: "+a+"\nSigner #2 certificate SHA-256 digest: "+b), (a,b))
        self.assertEqual(certificate_digests("Signer #1 certificate SHA-256 digest: "+":".join(["AB"]*32)), (a,))
    def test_reject(self):
        for s in ("", "Source Stamp Signer certificate SHA-256 digest: "+"ab"*32, "Signer #1 public key SHA-256 digest: "+"ab"*32, "Signer #1 certificate SHA-256 digest: ab"):
            with self.assertRaises(ValueError):
                certificate_digests(s)
    def test_compare(self):
        old = ("game",1,"1",("ab"*32,))
        compare(old,("game",2,"2",("ab"*32,)))
        for new in (("game",2,"2",("cd"*32,)),("other",2,"2",("ab"*32,)),("game",1,"2",("ab"*32,))):
            with self.assertRaises(SystemExit):
                compare(old,new)

if __name__ == "__main__":
    unittest.main()
