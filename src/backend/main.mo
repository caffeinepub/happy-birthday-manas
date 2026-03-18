import Text "mo:core/Text";

actor {
  public query ({ caller }) func getBirthdayGreeting(name : Text) : async Text {
    "Happy Birthday " # name # "!";
  };
};
