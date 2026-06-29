#include <bits/stdc++.h>
using namespace std;

int main() {
    
    string s;
    cin>>s;
    int n=s.length();
    for(int i=0;i<n/2;i++){
        if(s[i]!=s[n-i]){
            cout<<"false"<<'\n';
            return 0;
        }
    }
    cout<<"true"<<'\n';
    
    return 0;
}