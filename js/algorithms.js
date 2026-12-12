/* Complexity reference + practical data structures used by the app. */
globalThis.Complexity=[
 ['Linear Search','O(1)','O(n)','O(n)','O(1)'],['Binary Search','O(1)','O(log n)','O(log n)','O(1)'],
 ['Bubble Sort','O(n)','O(n²)','O(n²)','O(1)'],['Selection Sort','O(n²)','O(n²)','O(n²)','O(1)'],['Insertion Sort','O(n)','O(n²)','O(n²)','O(1)'],
 ['Merge Sort','O(n log n)','O(n log n)','O(n log n)','O(n)'],['Quick Sort','O(n log n)','O(n log n)','O(n²)','O(log n) average, O(n) worst']];
globalThis.DS=(()=>{
class Node{constructor(v){this.value=v;this.next=null}}
class LinkedList{constructor(max=8){this.head=null;this.size=0;this.max=max}
 addFront(v){const n=new Node(v);n.next=this.head;this.head=n;this.size++;if(this.size>this.max){let c=this.head;while(c.next&&c.next.next)c=c.next;c.next=null;this.size--}}
 toArray(){const o=[];for(let c=this.head;c;c=c.next)o.push(c.value);return o}}
class Queue{constructor(){this.items=[]}enqueue(v){this.items.push(v)}dequeue(){return this.items.shift()}get size(){return this.items.length}}
class Stack{constructor(){this.items=[]}push(v){this.items.push(v)}pop(){return this.items.pop()}peek(){return this.items[this.items.length-1]}get size(){return this.items.length}}
return{LinkedList,Queue,Stack};
})();
