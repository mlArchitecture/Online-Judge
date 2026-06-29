#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    getline(cin, s);

    string cleaned;
    for (char c : s)
        if (isalnum(c)) cleaned += tolower(c);

    cout << (cleaned == string(cleaned.rbegin(), cleaned.rend()) ? "true" : "false") << endl;
    return 0;
}