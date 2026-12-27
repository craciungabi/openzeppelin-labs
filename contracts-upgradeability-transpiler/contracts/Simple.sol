pragma solidity ^0.8.20;

contract NoInheritance {

}

contract Simple {
    uint256 public count;
    uint256 private local = 564;
    string private hello = "hello";
    bool public test = true;
    uint256 constant const = 32**22 + 8;

    constructor(uint256 num) {
        count = num;
    }

    function getHello() public view returns (string memory) {
        return hello;
    }
}

contract SimpleInheritanceA {
    uint256 private foo = 42;
    constructor() {}
}

contract SimpleInheritanceB is SimpleInheritanceA {
    bool private bar = false;
    constructor() {}
}

contract SimpleInheritanceC is SimpleInheritanceB {
    bool private foo;

}

contract DiamondA {
    uint256 private foo = 42;
    bool public bar;
    constructor(bool _bar) {
        bar = _bar;
    }
}

abstract contract DiamondB1 is DiamondA {}

abstract contract DiamondB2 is DiamondA {
    string public foo;
    constructor(string memory _foo) {
        foo = _foo;
    }

}

contract DiamondC is DiamondB1, DiamondB2 {
    constructor() DiamondA(true) DiamondB2("hello") DiamondB1() {

    }
}

contract InheritanceWithParamsParent {
    constructor(bool foo, uint256 bar) {}
}

contract InheritanceWithParamsConstructorChild is InheritanceWithParamsParent {
    constructor() InheritanceWithParamsParent(true, 564) {}
}

contract InheritanceWithParamsClassChild is
    InheritanceWithParamsParent(false, 87)
{
    constructor() {}
}
